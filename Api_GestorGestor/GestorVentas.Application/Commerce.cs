namespace GestorVentas.Application;

public sealed record ProductInput(string Sku, string Nombre, decimal Precio, int Stock, Guid? Version = null);
public sealed record ProductDto(Guid Id, string Sku, string Nombre, decimal Precio, int Stock, Guid Version);
public sealed record CustomerInput(string Nombre, string Email, Guid? Version = null);
public sealed record CustomerDto(Guid Id, string Nombre, string Email, Guid Version);
public sealed record LineInput(Guid ProductoId, int Cantidad);
public sealed record SaleInput(Guid ClienteId, List<LineInput> Detalles, Guid? Version = null);
public sealed record LineDto(Guid ProductoId, int Cantidad, decimal PrecioUnitario);
public sealed record SaleDto(Guid Id, Guid ClienteId, Guid Version, DateTime Fecha, List<LineDto> Detalles)
{
    public decimal Total => Detalles.Sum(l => l.Cantidad * l.PrecioUnitario);
}
public sealed record Paged<T>(int Pagina, int Tamano, int Total, List<T> Items);
public interface ICrud<TInput, TDto>
{
    Task<Paged<TDto>> List(Page page, CancellationToken ct);
    Task<TDto> Get(Guid id, CancellationToken ct);
    Task<TDto> Save(Guid? id, TInput input, CancellationToken ct);
    Task Delete(Guid id, CancellationToken ct);
}

