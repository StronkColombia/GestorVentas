namespace GestorVentas.Domain;

public sealed class Product : Audited, ITenantRow
{
    public Guid TenantId { get; set; }
    public string Sku { get; set; } = "";
    public string Name { get; set; } = "";
    public decimal? UnitCostCop { get; set; }
    public string? PricingJson { get; set; }
    public decimal Price { get; set; }
    public string? Description { get; set; }
    public string? Category { get; set; }
    public string? ImageUrl { get; set; }
    public bool Published { get; set; }
    public string Origin { get; set; } = "own_catalog";
    public int Stock { get; set; }
    public Guid Version { get; set; } = Guid.NewGuid();
}

public sealed class Customer : Audited, ITenantRow
{
    public Guid TenantId { get; set; }
    public string Name { get; set; } = "";
    public string Email { get; set; } = "";
    public Guid Version { get; set; } = Guid.NewGuid();
}

public sealed class Sale : Audited, ITenantRow
{
    public Guid TenantId { get; set; }
    public Guid CustomerId { get; set; }
    public Guid Version { get; set; } = Guid.NewGuid();
    public List<SaleLine> Lines { get; set; } = [];
}

public sealed class SaleLine : Audited, ITenantRow
{
    public Guid TenantId { get; set; }
    public Guid SaleId { get; set; }
    public Guid ProductId { get; set; }
    public decimal UnitPrice { get; set; }
    public int Quantity { get; set; }
}
