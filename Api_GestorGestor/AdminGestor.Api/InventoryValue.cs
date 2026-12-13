using GestorVentas.Domain;
using GestorVentas.Infrastructure;
using Microsoft.EntityFrameworkCore;

namespace AdminGestor.Api;

public static class InventoryValue
{
    private record Line(int Units, decimal? Cost, decimal? Price);

    private static object Totals(List<Line> lines)
    {
        var priced = lines.Where(l => l.Cost.HasValue && l.Price.HasValue).ToList();
        return new
        {
            units = lines.Sum(l => (long)l.Units),
            costUnits = lines.Where(l => l.Cost.HasValue).Sum(l => (long)l.Units),
            saleUnits = lines.Where(l => l.Price.HasValue).Sum(l => (long)l.Units),
            profitUnits = priced.Sum(l => (long)l.Units),
            costCop = lines.Sum(l => l.Cost * l.Units) ?? 0,
            saleCop = lines.Sum(l => l.Price * l.Units) ?? 0,
            profitCop = priced.Sum(l => (l.Price - l.Cost) * l.Units) ?? 0
        };
    }

    public static async Task<object> Read(SalesDb db, CancellationToken ct)
    {
        var available = from product in db.Set<Product>()
                        join variant in db.Set<ProductVariant>() on product.Id equals variant.ProductId into variants
                        from v in variants.DefaultIfEmpty()
                        where product.Stock > 0
                        select new Line(v == null ? product.Stock : v.Stock,
                            v == null ? product.UnitCostCop : v.UnitCostCop ?? product.UnitCostCop, product.Price);
        var pending = db.Set<IncomingItem>().Where(i => i.Status == "pendiente")
            .Select(i => new Line(i.Quantity, i.UnitCostCop, i.PriceCop));
        await using var snapshot = await db.Database.BeginTransactionAsync(System.Data.IsolationLevel.RepeatableRead, ct);
        var stock = await available.ToListAsync(ct);
        var incoming = await pending.ToListAsync(ct);
        await snapshot.CommitAsync(ct);
        return new { available = Totals(stock), incoming = Totals(incoming) };
    }
}
