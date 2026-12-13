using GestorVentas.Application;
using GestorVentas.Domain;
using Microsoft.EntityFrameworkCore;

namespace GestorVentas.Infrastructure;

public abstract class CrudService<TEntity, TInput, TDto>(SalesDb db) : ICrud<TInput, TDto>
    where TEntity : Audited, ITenantRow
{
    protected SalesDb Db => db;
    protected virtual IQueryable<TEntity> Rows => db.Set<TEntity>();
    protected abstract IQueryable<TEntity> Search(IQueryable<TEntity> query, string term);
    protected abstract TDto ToDto(TEntity entity);
    protected static RequestError Missing() => new(404, "Recurso inexistente.");
    protected static void CheckVersion(Guid actual, Guid? provided)
    {
        if (provided == null) throw new RequestError(400, "Indique la versión del recurso.");
        if (provided != actual) throw new RequestError(409, "El recurso cambió desde la última consulta.");
    }
    protected async Task<TEntity> Find(Guid id, CancellationToken ct) =>
        await Rows.SingleOrDefaultAsync(x => x.Id == id, ct) ?? throw Missing();

    public async Task<TDto> Get(Guid id, CancellationToken ct) => ToDto(await Find(id, ct));
    public async Task<Paged<TDto>> List(Page page, CancellationToken ct)
    {
        var offset = page.Offset();
        var rows = Rows.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(page.Buscar)) rows = Search(rows, page.Buscar.Trim());
        var count = await rows.CountAsync(ct);
        var items = await rows.OrderByDescending(x => x.CreatedAt).ThenBy(x => x.Id)
            .Skip(offset).Take(page.Tamano).ToListAsync(ct);
        return new(page.Pagina, page.Tamano, count, items.Select(ToDto).ToList());
    }

    public abstract Task<TDto> Save(Guid? id, TInput input, CancellationToken ct);
    public virtual async Task Delete(Guid id, CancellationToken ct)
    {
        db.Remove(await Find(id, ct));
        await db.SaveChangesAsync(ct);
    }
}

public sealed class ProductService(SalesDb db) : CrudService<Product, ProductInput, ProductDto>(db)
{
    protected override IQueryable<Product> Search(IQueryable<Product> rows, string term) =>
        rows.Where(p => p.Name.Contains(term) || p.Sku.Contains(term));
    protected override ProductDto ToDto(Product p) => new(p.Id, p.Sku, p.Name, p.Price, p.Stock, p.Version);
    public override async Task<ProductDto> Save(Guid? id, ProductInput input, CancellationToken ct)
    {
        var sku = input.Sku?.Trim().ToUpperInvariant();
        if (sku is not { Length: > 0 and <= 64 } || input.Stock < 0 || input.Precio <= 0 ||
            input.Precio >= 100000000000000m || decimal.Round(input.Precio, 2) != input.Precio)
            throw new RequestError(400, "SKU, precio o existencias inválidos.");
        var product = id.HasValue ? await Find(id.Value, ct) : new Product { TenantId = Db.Tenant };
        if (id.HasValue) CheckVersion(product.Version, input.Version);
        else Db.Add(product);
        product.Name = Inputs.Name(input.Nombre);
        product.Sku = sku;
        product.Price = input.Precio;
        product.Stock = input.Stock;
        product.Version = Guid.NewGuid();
        await Db.SaveChangesAsync(ct);
        return ToDto(product);
    }
}

public sealed class CustomerService(SalesDb db) : CrudService<Customer, CustomerInput, CustomerDto>(db)
{
    protected override IQueryable<Customer> Search(IQueryable<Customer> rows, string term) =>
        rows.Where(c => c.Name.Contains(term) || c.Email.Contains(term));
    protected override CustomerDto ToDto(Customer c) => new(c.Id, c.Name, c.Email, c.Version);
    public override async Task<CustomerDto> Save(Guid? id, CustomerInput input, CancellationToken ct)
    {
        var customer = id.HasValue ? await Find(id.Value, ct) : new Customer { TenantId = Db.Tenant };
        if (id.HasValue) CheckVersion(customer.Version, input.Version);
        else Db.Add(customer);
        customer.Name = Inputs.Name(input.Nombre);
        customer.Email = Inputs.Email(input.Email);
        customer.Version = Guid.NewGuid();
        await Db.SaveChangesAsync(ct);
        return ToDto(customer);
    }
}

