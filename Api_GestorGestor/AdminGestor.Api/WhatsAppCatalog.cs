using GestorVentas.Api;
using GestorVentas.Application;
using GestorVentas.Domain;
using GestorVentas.Infrastructure;
using Microsoft.EntityFrameworkCore;

namespace AdminGestor.Api;

public record ListingInput(string Name, string Collection, string? Detail, decimal PriceCop,
    Guid? ProductId, Guid? VariantId, Guid? Version, Guid? PhotoId = null);

public static class WhatsAppCatalog
{
    public static void MapWhatsAppCatalog(this WebApplication app)
    {
        var group = app.MapGroup("/api/tenant/whatsapp-catalog");
        group.MapGet("/", async (SalesDb db) =>
        {
            var phone = await Phone(db);
            var listings = await db.Set<WhatsAppListing>().Where(l => l.Phone == phone)
                .OrderBy(l => l.Collection).ThenBy(l => l.Name).ToListAsync();
            return new { phone, listings };
        }).Guard("productos.leer");
        group.MapPost("/", (SalesDb db, ListingInput input) => Save(db, input, null)).Guard("productos.escribir");
        group.MapPut("/{id:guid}", (Guid id, SalesDb db, ListingInput input) => Save(db, input, id)).Guard("productos.escribir");
    }

    static async Task<string> Phone(SalesDb db)
    {
        var number = await db.Set<StoreSettings>().Select(s => s.WhatsappPhone).SingleOrDefaultAsync();
        return new string((number ?? "").Where(char.IsAsciiDigit).ToArray());
    }

    static async Task<WhatsAppListing> Save(SalesDb db, ListingInput input, Guid? id)
    {
        var phone = await Phone(db);
        if (phone.Length is < 7 or > 15) throw new RequestError(400, "Configura el WhatsApp del comercio.");
        var item = id == null ? new WhatsAppListing { TenantId = db.Tenant, Phone = phone } :
            await db.Set<WhatsAppListing>().SingleOrDefaultAsync(l => l.Phone == phone && l.Id == id)
                ?? throw new RequestError(404, "Artículo inexistente.");
        if (id != null && item.Version != input.Version) throw new RequestError(409, "Actualiza el catálogo antes de editar.");
        if (input.PriceCop <= 0 || input.Detail?.Length > 2000) throw new RequestError(400, "Revisa el precio y la descripción.");
        if (input.ProductId != null && !await db.Set<Product>().AnyAsync(p => p.Id == input.ProductId))
            throw new RequestError(400, "Referencia inexistente.");
        if (input.VariantId != null && !await db.Set<ProductVariant>().AnyAsync(v =>
            v.ProductId == input.ProductId && v.Id == input.VariantId))
            throw new RequestError(400, "Variante inválida.");
        item.Name = Inputs.Name(input.Name);
        item.Collection = Inputs.Name(input.Collection);
        item.Detail = input.Detail?.Trim() ?? "";
        item.PriceCop = Catalog.CheckCost(input.PriceCop)!.Value;
        if (input.PhotoId != null && !await db.Set<CatalogPhoto>().AnyAsync(p => p.Id == input.PhotoId))
            throw new RequestError(400, "Foto inexistente.");
        item.PhotoId = input.PhotoId;
        item.ProductId = input.ProductId;
        item.VariantId = input.VariantId;
        item.Version = Guid.NewGuid();
        if (id == null) db.Add(item);
        await db.SaveChangesAsync();
        return item;
    }
}
