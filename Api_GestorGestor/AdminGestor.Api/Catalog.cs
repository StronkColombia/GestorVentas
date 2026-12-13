using GestorVentas.Api;
using GestorVentas.Application;
using GestorVentas.Domain;
using GestorVentas.Infrastructure;
using Microsoft.EntityFrameworkCore;
using QuestPDF.Fluent;
using QuestPDF.Helpers;

namespace AdminGestor.Api;

public record VariantInput(string Sku, string Talla, string Color, int Stock, Guid? Id = null, decimal? UnitCostCop = null);
public record CatalogInput(string? Referencia, string? Name, decimal? PriceCop, int? Stock,
    string? Category, string? Description, string? ImageUrl, bool? Published,
    List<VariantInput>? Variants, Guid? Version, decimal? UnitCostCop = null, bool ClearCost = false, Pricing? Pricing = null, int PacksReceived = 0);
public record Adjustment(int QuantityDelta, string Reason, Guid? VariantId, Guid Version);

public static class Catalog
{
    public static void MapCatalog(this WebApplication app)
    {
        var group = app.MapGroup("/api/tenant");
        group.MapGet("/products", async (SalesDb db) => new { products = await Read(db, false) }).Guard("productos.leer");
        group.MapPost("/products", (CatalogInput input, SalesDb db) => Save(db, null, input)).Guard("productos.escribir");
        group.MapPatch("/products/{id:guid}", (Guid id, CatalogInput input, SalesDb db) => Save(db, id, input)).Guard("productos.escribir");
        group.MapGet("/inventory/value", InventoryValue.Read).Guard("productos.leer");
        group.MapGet("/catalog.pdf", Export).Guard("productos.leer");
        group.MapGet("/inventory", async (SalesDb db, Guid? productId) =>
            await db.Set<InventoryMovement>().Where(m => productId == null || m.ProductId == productId)
                .OrderByDescending(m => m.CreatedAt).Take(250).ToListAsync()).Guard("productos.leer");
        group.MapPost("/products/{id:guid}/inventory", Adjust).Guard("productos.escribir");
    }

    static object View(Product p, IEnumerable<ProductVariant> variants) => new
    {
        p.Id, p.TenantId, referencia = p.Sku, p.Name, p.Description, p.Category, priceCop = p.Price, p.UnitCostCop,
        pricing = Pricing.Read(p.PricingJson), p.ImageUrl, p.Published, p.Stock, p.Origin, p.Version, p.UpdatedAt, hasVariants = variants.Any(),
        variants = variants.Select(v => new { v.Id, v.Sku, talla = v.Size, v.Color, v.Stock, v.UnitCostCop })
    };

    static async Task<object[]> Read(SalesDb db, bool published)
    {
        var products = await db.Set<Product>().AsNoTracking().Where(p => !published || p.Published)
            .OrderBy(p => p.Name).ToListAsync();
        var variants = (await db.Set<ProductVariant>().AsNoTracking().ToListAsync()).ToLookup(v => v.ProductId);
        return products.Select(p => View(p, variants[p.Id])).ToArray();
    }

    static async Task<Product> Find(SalesDb db, Guid id) =>
        await db.Set<Product>().SingleOrDefaultAsync(p => p.Id == id) ?? throw new RequestError(404, "Producto inexistente.");

    internal static decimal? CheckCost(decimal? cost)
    {
        if (cost.HasValue && (cost < 0 || cost >= 100000000000000m || decimal.Round(cost.Value, 2) != cost.Value))
            throw new RequestError(400, "Costo de entrada inválido.");
        return cost;
    }

    static async Task<object> Save(SalesDb db, Guid? id, CatalogInput input)
    {
        var product = id.HasValue ? await Find(db, id.Value) : new Product { TenantId = db.Tenant };
        if (input.Version.HasValue && input.Version != product.Version) throw new RequestError(409, "Actualice el producto.");
        if (!id.HasValue) db.Add(product);
        product.Name = Inputs.Name(input.Name ?? product.Name);
        product.Sku = (input.Referencia ?? product.Sku).Trim().ToUpperInvariant();
        var pricing = input.Pricing ?? Pricing.Read(product.PricingJson);
        product.Price = pricing?.Sellable == false ? 0 : input.PriceCop ?? product.Price;
        if (product.Sku.Length is 0 or > 64 || (product.Price <= 0 && pricing?.Sellable != false) || product.Price >= 100000000000000m ||
            decimal.Round(product.Price, 2) != product.Price) throw new RequestError(400, "Referencia o precio inválido.");
        product.UnitCostCop = input.ClearCost ? null : CheckCost(input.UnitCostCop) ?? product.UnitCostCop;
        if (pricing != null) product.PricingJson = await pricing.Save(db, product);
        if (pricing?.Supply == true && (input.Variants?.Count > 0 || await db.Set<ProductVariant>().AnyAsync(v => v.ProductId == product.Id)))
            throw new RequestError(400, "Los insumos se manejan sin variantes.");
        if (pricing?.Service == true && input.Stock > 0) throw new RequestError(400, "Un servicio no tiene stock.");
        product.Category = input.Category ?? product.Category;
        product.Description = input.Description ?? product.Description;
        product.Published = pricing?.Sellable != false && (input.Published ?? product.Published);
        if (input.ImageUrl?.StartsWith(Photos.Prefix) == true &&
            (!Guid.TryParse(input.ImageUrl[Photos.Prefix.Length..], out var photoId) ||
            !await db.Set<CatalogPhoto>().AnyAsync(p => p.Id == photoId)))
            throw new RequestError(400, "Foto inexistente.");
        product.ImageUrl = input.ImageUrl ?? product.ImageUrl;
        var variants = await db.Set<ProductVariant>().Where(v => v.ProductId == product.Id).ToListAsync();
        if (input.Variants is { } rows)
        {
            if (rows.Any(v => v == null || string.IsNullOrWhiteSpace(v.Sku) || v.Sku.Length > 64 ||
                v.Talla?.Trim().Length is null or 0 or > 64 || v.Color?.Trim().Length is null or 0 or > 64 || v.Stock < 0)
                || rows.DistinctBy(v => v.Sku.Trim().ToUpperInvariant()).Count() != rows.Count ||
                rows.Sum(v => (long)v.Stock) > int.MaxValue)
                throw new RequestError(400, "Variantes inválidas.");
            if (variants.Any(v => !rows.Any(r => r.Id == v.Id)))
                throw new RequestError(409, "Conserve las variantes existentes para mantener su historial.");
            if (variants.Count == 0 && rows.Count > 0 && product.Stock > 0)
                Move(db, product, null, -product.Stock, "Distribución en variantes");
            var seen = new HashSet<Guid>();
            foreach (var row in rows)
            {
                var variant = row.Id.HasValue ? variants.SingleOrDefault(v => v.Id == row.Id)
                    ?? throw new RequestError(404, "Variante inexistente.") :
                    new ProductVariant { TenantId = db.Tenant, ProductId = product.Id };
                if (!seen.Add(variant.Id)) throw new RequestError(400, "Variante repetida.");
                if (!row.Id.HasValue)
                {
                    variants.Add(variant);
                    db.Add(variant);
                }
                variant.Sku = row.Sku.Trim().ToUpperInvariant();
                variant.UnitCostCop = CheckCost(row.UnitCostCop);
                variant.Size = row.Talla.Trim();
                variant.Color = row.Color.Trim();
                Move(db, product, variant, row.Stock - variant.Stock, "Edición de catálogo");
            }
        }
        if (input.Stock is int stock && variants.Count == 0)
        {
            if (stock < 0) throw new RequestError(400, "Stock negativo.");
            Move(db, product, null, stock - product.Stock, "Edición de catálogo");
        }
        else if (variants.Count > 0 && input.Variants == null && input.Stock.HasValue)
            throw new RequestError(400, "Ajuste el stock por variante.");
        if (input.PacksReceived != 0)
        {
            if (input.PacksReceived < 0 || pricing?.Pack == null || variants.Count > 0 ||
                (long)input.PacksReceived * pricing.Pack.Units > int.MaxValue || id.HasValue && input.Version == null)
                throw new RequestError(400, "Revisa los paquetes recibidos y la versión del producto.");
            Move(db, product, null, input.PacksReceived * pricing.Pack.Units, "Entrada de paquetes");
        }
        product.Version = Guid.NewGuid();
        await db.SaveChangesAsync();
        return new { product = View(product, variants) };
    }

    internal static void Move(SalesDb db, Product product, ProductVariant? variant, int delta, string reason)
    {
        if (delta == 0) return;
        if (Pricing.Read(product.PricingJson)?.Service == true) throw new RequestError(409, "Servicio sin inventario.");
        if ((long)product.Stock + delta is < 0 or > int.MaxValue ||
            variant != null && (long)variant.Stock + delta is < 0 or > int.MaxValue)
            throw new RequestError(409, "Existencias insuficientes o fuera de rango.");
        product.Stock += delta;
        product.Version = Guid.NewGuid();
        if (variant != null)
        {
            variant.Stock += delta;
            variant.Version = Guid.NewGuid();
        }
        db.Add(new InventoryMovement { TenantId = db.Tenant, ProductId = product.Id, VariantId = variant?.Id,
            QuantityDelta = delta, Reason = reason, UnitCostCop = variant?.UnitCostCop ?? product.UnitCostCop });
    }

    static async Task<object> Adjust(Guid id, SalesDb db, Adjustment input)
    {
        var p = await Find(db, id);
        if (p.Version != input.Version) throw new RequestError(409, "Actualice el producto.");
        var variants = await db.Set<ProductVariant>().Where(v => v.ProductId == id).ToListAsync();
        var variant = variants.SingleOrDefault(v => v.Id == input.VariantId);
        if (input.QuantityDelta == 0 || (variants.Count > 0 || input.VariantId.HasValue) && variant == null)
            throw new RequestError(400, "Cantidad o variante inválida.");
        Move(db, p, variant, input.QuantityDelta, Inputs.Name(input.Reason));
        await db.SaveChangesAsync();
        return new { product = View(p, variants) };
    }

    static async Task<IResult> Export(SalesDb db, bool preview = false)
    {
        const string ink = "#153F38";
        var company = (await db.Companies.Select(c => c.Name).SingleAsync()).Replace("✨", "").Trim();
        var number = await db.Set<StoreSettings>().Select(s => s.WhatsappPhone).SingleOrDefaultAsync();
        var phone = new string((number ?? "").Where(char.IsAsciiDigit).ToArray());
        var products = await db.Set<Product>()
            .Where(p => p.Stock > 0 && (preview ? p.ImageUrl != null && p.ImageUrl.StartsWith(Photos.Prefix) : p.Published))
            .OrderBy(p => p.Category).ThenBy(p => p.Name).ThenBy(p => p.Sku)
            .Select(p => new { p.Id, p.Sku, p.Name, p.Price, p.Category, p.Stock, p.Description, p.ImageUrl }).ToListAsync();
        var variants = (await db.Set<ProductVariant>().Where(v => v.Stock > 0)
            .Select(v => new { v.ProductId, v.Size, v.Color }).ToListAsync()).ToLookup(v => v.ProductId);
        var ids = products.Where(p => p.ImageUrl?.StartsWith(Photos.Prefix) == true)
            .Select(p => Guid.TryParse(p.ImageUrl![Photos.Prefix.Length..], out var id) ? id : Guid.Empty).Distinct().ToArray();
        var photos = await db.Set<CatalogPhoto>().Where(p => ids.Contains(p.Id))
            .ToDictionaryAsync(p => Photos.Prefix + p.Id, p => p.Content);
        if (preview) products.RemoveAll(p => !photos.ContainsKey(p.ImageUrl!));
        var culture = System.Globalization.CultureInfo.GetCultureInfo("es-CO");
        var pdf = Document.Create(doc => doc.Page(page =>
        {
            page.Size(PageSizes.A4);
            page.Margin(30);
            page.Header().PaddingBottom(14).Column(header =>
            {
                header.Item().Text(preview ? "CATÁLOGO   /   VISTA PREVIA PRIVADA" : "CATÁLOGO").FontSize(9).FontColor(ink).Bold();
                header.Item().PaddingTop(3).Text(company).FontSize(24).Bold().FontColor(ink);
            });
            page.Content().Column(column =>
            {
                column.Spacing(14);
                if (products.Count == 0) column.Item().Text("Sin productos disponibles.");
                foreach (var pair in products.Chunk(2))
                {
                    column.Item().ShowEntire().Row(row =>
                    {
                        row.Spacing(14);
                        foreach (var p in pair)
                        {
                            row.RelativeItem().Border(0.7f).BorderColor("#DCE4DE").Column(card =>
                            {
                                var frame = card.Item().Height(213).Background("#F4F3EF");
                                if (p.ImageUrl != null && photos.TryGetValue(p.ImageUrl, out var photo))
                                    frame.AlignCenter().Image(photo, QuestPDF.Infrastructure.ImageScaling.FitArea);
                                else frame.AlignCenter().AlignMiddle().Text(p.Category ?? company).FontColor(ink);
                                card.Item().Padding(11).Column(info =>
                                {
                                    info.Spacing(4);
                                    info.Item().Text($"{p.Sku}    /    {p.Category}").FontSize(9).FontColor("#546860");
                                    info.Item().Text(p.Name).FontSize(13).Bold();
                                    var options = variants[p.Id].GroupBy(v => v.Color)
                                        .Select(g => string.Join(" · ", new[] { g.Key == "Sin dato" ? "" : g.Key,
                                            string.Join(", ", g.Select(v => v.Size).Where(s => s != "Sin dato").Distinct()
                                                .OrderBy(s => Array.IndexOf(new[] { "XS", "S", "M", "L", "XL", "XXL" }, s))) }
                                            .Where(s => s.Length > 0))).Where(s => s.Length > 0);
                                    var detail = string.Join("   /   ", options);
                                    if (detail.Length > 0) info.Item().Text(detail.Length > 140 ? "Consulta colores y tallas disponibles" : detail).FontSize(9);
                                    if (!string.IsNullOrWhiteSpace(p.Description) && p.Description.Length <= 160)
                                        info.Item().Text(p.Description).FontSize(9);
                                    var price = p.Price.ToString(p.Price == decimal.Truncate(p.Price) ? "N0" : "N2", culture);
                                    info.Item().Text($"$ {price} COP").FontSize(15).FontColor(ink).Bold();
                                });
                            });
                        }
                        if (pair.Length == 1) row.RelativeItem();
                    });
                }
            });
            page.Footer().PaddingTop(10).BorderTop(1).BorderColor("#DCE4DE").PaddingTop(7).Row(row =>
            {
                if (phone.Length is >= 7 and <= 15)
                    row.RelativeItem().Hyperlink("https://wa.me/" + phone).Text("WhatsApp  +" + phone).FontSize(10).FontColor(ink).Bold();
                row.RelativeItem().AlignRight().Text(t =>
                {
                    t.Span("Vitria by Falcrosoft    ·    ").FontSize(9);
                    t.CurrentPageNumber().FontSize(9);
                });
            });
        })).GeneratePdf();
        return Results.File(pdf, "application/pdf", preview ? "vista-previa.pdf" : "catalogo.pdf");
    }
}
