using GestorVentas.Api;
using GestorVentas.Application;
using GestorVentas.Domain;
using GestorVentas.Infrastructure;
using Microsoft.EntityFrameworkCore;

namespace AdminGestor.Api;

public record IncomingInput(Guid Id, string Sku, string Name, int Quantity, string? Category,
    string? Size, string? Color, string? Supplier, decimal? UnitCostCop, decimal? PriceCop, Guid? Version);
public record IncomingAction(Guid Version);

public static class Incoming
{
    public static void MapIncoming(this WebApplication app)
    {
        var group = app.MapGroup("/api/tenant/incoming");
        group.MapGet("/", (SalesDb db) => db.Set<IncomingItem>().AsNoTracking()
            .OrderByDescending(i => i.CreatedAt).ToListAsync()).Guard("productos.leer");
        group.MapPost("/", Save).Guard("productos.escribir");
        group.MapPost("/{id:guid}/receive", Receive).Guard("productos.escribir");
        group.MapPost("/{id:guid}/cancel", async (Guid id, IncomingAction action, SalesDb db) =>
        {
            var item = await Pending(db, id, action.Version);
            item.Status = "cancelado";
            item.Version = Guid.NewGuid();
            await db.SaveChangesAsync();
            return item;
        }).Guard("productos.escribir");
    }

    static async Task<IncomingItem> Pending(SalesDb db, Guid id, Guid version)
    {
        var item = await db.Set<IncomingItem>().SingleOrDefaultAsync(i => i.Id == id)
            ?? throw new RequestError(404, "Entrada inexistente.");
        if (item.Status != "pendiente" || item.Version != version)
            throw new RequestError(409, "Esta entrada cambió o ya fue procesada. Actualiza la lista.");
        return item;
    }

    static async Task<IncomingItem> Save(IncomingInput input, SalesDb db)
    {
        if (input.Id == Guid.Empty || input.Quantity <= 0 || string.IsNullOrWhiteSpace(input.Sku) ||
            input.Sku.Length > 64 || input.Category?.Length > 120 || input.Supplier?.Length > 120 ||
            input.Size?.Length > 64 || input.Color?.Length > 64 || input.PriceCop <= 0)
            throw new RequestError(400, "Revisa la referencia, cantidad y precios.");
        var item = input.Version is Guid version ? await Pending(db, input.Id, version)
            : new IncomingItem { Id = input.Id, TenantId = db.Tenant };
        if (input.Version == null) db.Add(item);
        item.Sku = input.Sku.Trim().ToUpperInvariant();
        item.Name = Inputs.Name(input.Name);
        item.Category = input.Category?.Trim() ?? "";
        item.Size = input.Size?.Trim() ?? "";
        item.Color = input.Color?.Trim() ?? "";
        item.Supplier = input.Supplier?.Trim() ?? "";
        item.Quantity = input.Quantity;
        item.UnitCostCop = Catalog.CheckCost(input.UnitCostCop);
        item.PriceCop = Catalog.CheckCost(input.PriceCop);
        item.Version = Guid.NewGuid();
        await db.SaveChangesAsync();
        return item;
    }

    static async Task<IncomingItem> Receive(Guid id, IncomingAction action, SalesDb db)
    {
        var item = await Pending(db, id, action.Version);
        var product = await db.Set<Product>().SingleOrDefaultAsync(p => p.Sku == item.Sku);
        if (product == null)
        {
            product = new Product { TenantId = db.Tenant, Sku = item.Sku, Name = item.Name,
                Category = item.Category, Published = false,
                Price = item.PriceCop ?? throw new RequestError(400, "Indica el precio de venta antes de recibir.") };
            db.Add(product);
        }
        else if (!string.Equals(product.Name, item.Name, StringComparison.OrdinalIgnoreCase))
            throw new RequestError(409, "La referencia corresponde a otro nombre. Revisa la entrada.");
        var variants = await db.Set<ProductVariant>().Where(v => v.ProductId == product.Id).ToListAsync();
        ProductVariant? variant = null;
        if (item.Size != "" || item.Color != "")
        {
            if (variants.Count == 0 && product.Stock > 0)
                throw new RequestError(409, "Distribuye primero las existencias del producto en variantes.");
            var size = item.Size == "" ? "Sin dato" : item.Size;
            var color = item.Color == "" ? "Sin dato" : item.Color;
            var matches = variants.Where(v => string.Equals(v.Size, size, StringComparison.OrdinalIgnoreCase)
                && string.Equals(v.Color, color, StringComparison.OrdinalIgnoreCase)).ToList();
            if (matches.Count > 1) throw new RequestError(409, "Hay variantes duplicadas para esta talla y color.");
            variant = matches.SingleOrDefault();
            if (variant == null)
            {
                variant = new ProductVariant { TenantId = db.Tenant, ProductId = product.Id,
                    Sku = "LT-V-" + item.Id.ToString("N"), Size = size, Color = color };
                db.Add(variant);
            }
            variant.UnitCostCop = item.UnitCostCop ?? variant.UnitCostCop;
        }
        else if (variants.Count > 0) throw new RequestError(400, "Indica talla o color para esta referencia.");
        else product.UnitCostCop = item.UnitCostCop ?? product.UnitCostCop;
        Catalog.Move(db, product, variant, item.Quantity, "Recepción " + item.Id);
        item.Status = "recibido";
        item.Version = Guid.NewGuid();
        await db.SaveChangesAsync();
        return item;
    }
}
