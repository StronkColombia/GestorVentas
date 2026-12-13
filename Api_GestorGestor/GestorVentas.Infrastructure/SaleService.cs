using GestorVentas.Application;
using GestorVentas.Domain;
using Microsoft.EntityFrameworkCore;

namespace GestorVentas.Infrastructure;

public sealed class SaleService(SalesDb db) : CrudService<Sale, SaleInput, SaleDto>(db)
{
    protected override IQueryable<Sale> Rows => Db.Set<Sale>().Include(s => s.Lines);
    protected override IQueryable<Sale> Search(IQueryable<Sale> rows, string term)
    {
        if (Guid.TryParse(term, out var id)) return rows.Where(s => s.Id == id || s.CustomerId == id);
        return rows.Where(s => Db.Set<Customer>().Any(c => c.Id == s.CustomerId && c.Name.Contains(term)));
    }
    protected override SaleDto ToDto(Sale s) => new(s.Id, s.CustomerId, s.Version, s.CreatedAt,
        s.Lines.OrderBy(l => l.ProductId).Select(l => new LineDto(l.ProductId, l.Quantity, l.UnitPrice)).ToList());

    public override async Task<SaleDto> Save(Guid? id, SaleInput input, CancellationToken ct)
    {
        if (input.Detalles is not { Count: > 0 and <= 200 } ||
            input.Detalles.Any(l => l is null || l.ProductoId == Guid.Empty || l.Cantidad < 1) ||
            input.Detalles.DistinctBy(l => l.ProductoId).Count() != input.Detalles.Count)
            throw new RequestError(400, "Indique entre 1 y 200 productos distintos con cantidades positivas.");
        var sale = id.HasValue ? await Find(id.Value, ct) : new Sale { TenantId = Db.Tenant };
        if (id.HasValue) CheckVersion(sale.Version, input.Version);
        else Db.Add(sale);
        if (!await Db.Set<Customer>().AnyAsync(c => c.Id == input.ClienteId, ct)) throw Missing();
        sale.CustomerId = input.ClienteId;
        sale.Version = Guid.NewGuid();
        await SetQuantities(sale, input.Detalles.ToDictionary(l => l.ProductoId, l => l.Cantidad), ct);
        await Db.SaveChangesAsync(ct);
        return ToDto(sale);
    }

    public override async Task Delete(Guid id, CancellationToken ct)
    {
        var sale = await Find(id, ct);
        await SetQuantities(sale, new Dictionary<Guid, int>(), ct);
        Db.Remove(sale);
        await Db.SaveChangesAsync(ct);
    }

    async Task SetQuantities(Sale sale, Dictionary<Guid, int> requested, CancellationToken ct)
    {
        var previous = sale.Lines.ToDictionary(l => l.ProductId);
        var ids = requested.Keys.Union(previous.Keys).ToArray();
        var products = await Db.Set<Product>().Where(p => ids.Contains(p.Id)).ToListAsync(ct);
        if (products.Count != ids.Length) throw Missing();
        foreach (var product in products)
        {
            previous.TryGetValue(product.Id, out var line);
            var quantity = requested.GetValueOrDefault(product.Id);
            var stock = (long)product.Stock + (line?.Quantity ?? 0) - quantity;
            if (stock < 0 || stock > int.MaxValue) throw new RequestError(409, "Existencias insuficientes o fuera de rango.");
            if (stock != product.Stock)
            {
                product.Stock = (int)stock;
                product.Version = Guid.NewGuid();
            }
            if (quantity == 0 && line != null)
            {
                sale.Lines.Remove(line);
                Db.Remove(line);
            }
            else if (line != null) line.Quantity = quantity;
            else
            {
                var added = new SaleLine { TenantId = Db.Tenant, SaleId = sale.Id, ProductId = product.Id,
                    UnitPrice = product.Price, Quantity = quantity };
                sale.Lines.Add(added);
                Db.Add(added);
            }
        }
    }
}

