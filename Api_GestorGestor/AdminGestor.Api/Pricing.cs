using GestorVentas.Application;
using GestorVentas.Domain;
using GestorVentas.Infrastructure;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;

namespace AdminGestor.Api;

public record Extra(int Amount, bool Included);
public record Component(Guid ProductId, int Quantity, bool Once, bool Included);
public record Pack(decimal Cost, int Units);
public record Charge(string Name, decimal Amount, bool Once, string Key);
public record Consumption(Guid ProductId, int Quantity);

public record Pricing(decimal Margin, Extra[] Extras, string[]? Roles = null, Pack? Pack = null, Component[]? Components = null)
{
    static readonly string[] Labels = ["Tarjeta", "Etiqueta", "Bolsa", "Domicilio"];
    public static Pricing? Read(string? json) => json == null ? null : JsonSerializer.Deserialize<Pricing>(json);
    public bool Sellable => Roles == null || Roles.Contains("sale");
    public bool Service => Roles?.Contains("service") == true;
    public bool Supply => Roles?.Any(r => r is "material" or "packaging" or "service") == true;

    public async Task<string> Save(SalesDb db, Product product)
    {
        if (Margin is < 0 or > 99.99m || Extras?.Length != 4 || Extras.Any(x => x == null || x.Amount is < 0 or > 100000000)
            || Roles is { Length: 0 } || Roles?.Any(r => r is not ("sale" or "material" or "packaging" or "service" or "bundle")) == true
            || (!Sellable && !Supply) || (Service && (Sellable || Pack != null || product.Stock > 0))
            || Components?.Length > 60 || Components?.Any(c => c == null || c.ProductId == product.Id || c.Quantity is < 1 or > 100000) == true)
            throw new RequestError(400, "Revisa clasificación, cantidades, costos y margen.");
        if (Pack != null)
        {
            if (Pack.Units <= 0 || Pack.Cost <= 0) throw new RequestError(400, "Presentación inválida.");
            product.UnitCostCop = decimal.Round(Catalog.CheckCost(Pack.Cost)!.Value / Pack.Units, 2, MidpointRounding.AwayFromZero);
            if (product.UnitCostCop == 0) throw new RequestError(400, "El costo unitario mínimo es 0,01 COP.");
        }
        if (Supply && product.UnitCostCop == null) throw new RequestError(400, "Registra el costo del insumo.");
        if (Components is { Length: > 0 })
        {
            if (!Sellable || Supply || Components.DistinctBy(c => c.ProductId).Count() != Components.Length)
                throw new RequestError(400, "Usa insumos distintos en un producto de venta sin función de insumo.");
            await Sources(db, [this]);
        }
        var old = Read(product.PricingJson);
        if (old?.Supply == true && (!Supply || old.Service != Service))
        {
            var recipes = await db.Set<Product>().Where(p => p.PricingJson != null).Select(p => p.PricingJson).ToListAsync();
            if (recipes.Any(json => Read(json)?.Components?.Any(c => c.ProductId == product.Id) == true))
                throw new RequestError(409, "El insumo está vinculado a otro producto.");
        }
        return JsonSerializer.Serialize(this);
    }

    public static async Task<Dictionary<Guid,Product>> Sources(SalesDb db, IEnumerable<Pricing?> recipes)
    {
        var ids = recipes.SelectMany(p => p?.Components ?? []).Select(c => c.ProductId).Distinct().ToArray();
        if (ids.Length == 0) return [];
        var sources = await db.Set<Product>().Where(p => ids.Contains(p.Id)).ToDictionaryAsync(p => p.Id);
        if (sources.Count != ids.Length || sources.Values.Any(p => Read(p.PricingJson)?.Supply != true || p.UnitCostCop == null)
            || await db.Set<ProductVariant>().AnyAsync(v => ids.Contains(v.ProductId)))
            throw new RequestError(409, "Selecciona insumos simples del comercio con costo registrado.");
        return sources;
    }

    public static int Available(int stock, Pricing? pricing, Dictionary<Guid,Product> sources)
    {
        foreach (var c in pricing?.Components ?? [])
        {
            var source = sources[c.ProductId];
            if (Read(source.PricingJson)?.Service == true) continue;
            if (source.Stock < c.Quantity) return 0;
            if (!c.Once) stock = Math.Min(stock, source.Stock / c.Quantity);
        }
        return stock;
    }

    public IEnumerable<Charge> Charges(Dictionary<Guid,Product> sources)
    {
        for (int i = 0; i < Extras.Length; i++)
            if (!Extras[i].Included && Extras[i].Amount > 0)
                yield return new(Labels[i], Extras[i].Amount, i == 3, Labels[i]);
        foreach (var c in Components ?? [])
            if (!c.Included)
            {
                var p = sources[c.ProductId];
                yield return new(p.Name, p.UnitCostCop!.Value * c.Quantity, c.Once, $"{p.Id}:{c.Once}");
            }
    }

    public static async Task Consume(SalesDb db, SalesOrder order)
    {
        if (order.SuppliesJson == null) return;
        foreach (var line in JsonSerializer.Deserialize<Consumption[]>(order.SuppliesJson)!)
        {
            var p = await db.Set<Product>().SingleOrDefaultAsync(x => x.Id == line.ProductId);
            if (p == null || await db.Set<ProductVariant>().AnyAsync(v => v.ProductId == line.ProductId))
                throw new RequestError(409, "Insumo no disponible.");
            Catalog.Move(db, p, null, -line.Quantity, "Pedido " + order.OrderNumber);
        }
    }
}
