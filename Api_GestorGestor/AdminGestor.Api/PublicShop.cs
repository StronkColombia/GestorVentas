using GestorVentas.Application;
using GestorVentas.Domain;
using GestorVentas.Infrastructure;
using Microsoft.EntityFrameworkCore;

namespace AdminGestor.Api;

public static class PublicShop
{
    // A company opts in through its public catalog settings or an explicit shop phone.
    static async Task<string?> Open(Guid company, RequestScope scope, SalesDb db, IConfiguration config)
    {
        scope.TenantId = company;
        scope.UserId = null;
        if (!await db.Companies.AnyAsync(c => c.Active)) return null;
        var settings = await db.Set<StoreSettings>().AsNoTracking().SingleOrDefaultAsync();
        var phone = config[$"PublicShops:{company}:WhatsApp"];
        if (string.IsNullOrWhiteSpace(phone) && settings?.CatalogoWebPublico == true)
            phone = settings.WhatsappPhone;
        var digits = new string((phone ?? "").Where(char.IsAsciiDigit).ToArray());
        return digits.Length is >= 8 and <= 15 ? digits : null;
    }

    public static void MapPublicShop(this WebApplication app)
    {
        app.MapGet("/api/shop", async (SalesDb db, IConfiguration config) =>
        {
            var configured = config.GetSection("PublicShops").GetChildren()
                .Where(s => (s["WhatsApp"] ?? "").Count(char.IsAsciiDigit) is >= 8 and <= 15)
                .Select(s => Guid.TryParse(s.Key, out var id) ? id : Guid.Empty).ToArray();
            var settings = await db.Set<StoreSettings>().IgnoreQueryFilters()
                .Where(s => s.CatalogoWebPublico).Select(s => new { s.TenantId, s.WhatsappPhone }).ToListAsync();
            var ids = configured.Concat(settings.Where(s => s.WhatsappPhone.Count(char.IsAsciiDigit) is >= 8 and <= 15)
                .Select(s => s.TenantId)).Distinct().ToArray();
            return await db.Companies.IgnoreQueryFilters().Where(c => c.Active && ids.Contains(c.Id))
                .OrderBy(c => c.Name).Select(c => new { c.Id, c.Name }).ToListAsync();
        });
        var shop = app.MapGroup("/api/shop/{company:guid}");
        shop.MapGet("", async (Guid company, RequestScope scope, SalesDb db, IConfiguration config) =>
        {
            var phone = await Open(company, scope, db, config);
            if (phone == null) return Results.NotFound();
            var products = await db.Set<Product>().Where(p => p.Published).OrderBy(p => p.Name)
                .Select(p => new { p.Id, p.Sku, p.Name, p.Description, p.Price, p.Stock, p.ImageUrl, p.PricingJson,
                    variants = db.Set<ProductVariant>().Where(v => v.ProductId == p.Id)
                        .Select(v => new { v.Id, v.Size, v.Color, v.Stock }).ToList() }).ToListAsync();
            var sources = await Pricing.Sources(db, products.Select(p => Pricing.Read(p.PricingJson)));
            return Results.Ok(new { name = await db.Companies.Select(c => c.Name).SingleAsync(), phone, products = products.Select(p => new {
                p.Id, p.Sku, p.Name, p.Description, p.Price, p.ImageUrl,
                Stock = Pricing.Available(p.Stock, Pricing.Read(p.PricingJson), sources),
                variants = p.variants.Select(v => new {
                    v.Id, v.Size, v.Color, Stock = Pricing.Available(v.Stock, Pricing.Read(p.PricingJson), sources)
                }),
                charges = Pricing.Read(p.PricingJson)?.Charges(sources) ?? []
            }) });
        });
        shop.MapGet("/photos/{photo:guid}", async (Guid company, Guid photo, RequestScope scope, SalesDb db, IConfiguration config) =>
        {
            if (await Open(company, scope, db, config) == null ||
                !await db.Set<Product>().AnyAsync(p => p.Published && p.ImageUrl == Photos.Prefix + photo))
                return Results.NotFound();
            var bytes = await db.Set<CatalogPhoto>().Where(p => p.Id == photo).Select(p => p.Content).SingleOrDefaultAsync();
            return bytes == null ? Results.NotFound() : Results.File(bytes, "image/jpeg");
        });
        shop.MapPost("/orders", async (Guid company, PublicOrder input, RequestScope scope, SalesDb db, IConfiguration config) =>
        {
            if (await Open(company, scope, db, config) == null) return Results.NotFound();
            if (input.Phone == null || input.Phone.Length > 32 || input.Phone.Count(char.IsAsciiDigit) is < 7 or > 15)
                throw new RequestError(400, "Revisa el teléfono de contacto.");
            var order = new OrderInput(input.Name, input.Phone, input.Items, null, false, false, null, null);
            return Results.Ok(await Orders.Create(db, order, publicShop: true));
        }).RequireRateLimiting("public-orders");
    }
}

public record PublicOrder(string Name, string Phone, List<ItemInput> Items);
