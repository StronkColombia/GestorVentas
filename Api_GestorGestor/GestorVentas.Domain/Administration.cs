using System.ComponentModel.DataAnnotations;

namespace GestorVentas.Domain;

public sealed class ServicePlan : Audited
{
    [MaxLength(64)]
    public string Code { get; set; } = "";
    [MaxLength(120)]
    public string Name { get; set; } = "";
    public decimal PriceCop { get; set; }
    public int BillingDays { get; set; }
    public int MaxResponses { get; set; }
    public int MaxLocations { get; set; }
    public int MaxUsers { get; set; }
    public bool VatIncluded { get; set; }
    public decimal SetupFeeCop { get; set; }
    public string Summary { get; set; } = "";
    public string Disclaimer { get; set; } = "";
}

public sealed class StoreSettings : Audited, ITenantRow
{
    public Guid TenantId { get; set; }
    [MaxLength(100)]
    public string Slug { get; set; } = "";
    [MaxLength(120)]
    public string City { get; set; } = "";
    [MaxLength(32)]
    public string WhatsappPhone { get; set; } = "";
    [MaxLength(40)]
    public string Vertical { get; set; } = "";
    [MaxLength(32)]
    public string CatalogOrigin { get; set; } = "";
    public Guid PlanId { get; set; }
    public DateTime PlanStartedAt { get; set; }
    public DateTime PlanExpiresAt { get; set; }
    public int ResponsesUsed { get; set; }
    public int LocationsCount { get; set; }
    public bool Boleteria { get; set; }
    public bool Confiteria { get; set; }
    public bool VariantesTallaColor { get; set; }
    public bool CatalogoWebPublico { get; set; }
    public bool EnviosYGuias { get; set; }
    public bool SimuladorWhatsapp { get; set; }
}

public sealed class ExternalConnector : Audited, ITenantRow
{
    public Guid TenantId { get; set; }
    [MaxLength(120)]
    public string ProviderName { get; set; } = "";
    public string BaseUrl { get; set; } = "";
    public bool SupportsAvailabilityCheck { get; set; }
    public bool SupportsSeatReservation { get; set; }
    public bool SupportsSaleClosure { get; set; }
    public DateTime? LastSyncAt { get; set; }
    public string? StatusNote { get; set; }
}

public sealed class ProductVariant : Audited, ITenantRow
{
    public decimal? UnitCostCop { get; set; }
    public Guid TenantId { get; set; }
    public Guid ProductId { get; set; }
    [MaxLength(64)]
    public string Sku { get; set; } = "";
    [MaxLength(64)]
    public string Size { get; set; } = "";
    [MaxLength(64)]
    public string Color { get; set; } = "";
    public int Stock { get; set; }
    public Guid Version { get; set; } = Guid.NewGuid();
}

public sealed class CatalogPhoto : Audited, ITenantRow
{
    public Guid TenantId { get; set; }
    [MaxLength(64)] public string Digest { get; set; } = "";
    public byte[] Content { get; set; } = [];
}

public sealed class WhatsAppListing : Audited, ITenantRow
{
    public Guid TenantId { get; set; }
    public Guid? PhotoId { get; set; }
    [MaxLength(32)] public string Phone { get; set; } = "";
    [MaxLength(120)] public string Name { get; set; } = "";
    [MaxLength(120)] public string Collection { get; set; } = "";
    public string Detail { get; set; } = "";
    public decimal PriceCop { get; set; }
    public Guid? ProductId { get; set; }
    public Guid? VariantId { get; set; }
    public Guid Version { get; set; } = Guid.NewGuid();
}

public sealed class IncomingItem : Audited, ITenantRow
{
    public Guid TenantId { get; set; }
    [MaxLength(64)] public string Sku { get; set; } = "";
    [MaxLength(120)] public string Name { get; set; } = "";
    [MaxLength(120)] public string Category { get; set; } = "";
    [MaxLength(64)] public string Size { get; set; } = "";
    [MaxLength(64)] public string Color { get; set; } = "";
    [MaxLength(120)] public string Supplier { get; set; } = "";
    public int Quantity { get; set; }
    public decimal? UnitCostCop { get; set; }
    public decimal? PriceCop { get; set; }
    [MaxLength(16)] public string Status { get; set; } = "pendiente";
    public Guid Version { get; set; } = Guid.NewGuid();
}

public sealed class InventoryMovement : Audited, ITenantRow
{
    public decimal? UnitCostCop { get; set; }
    public Guid TenantId { get; set; }
    public Guid ProductId { get; set; }
    public Guid? VariantId { get; set; }
    public int QuantityDelta { get; set; }
    [MaxLength(120)]
    public string Reason { get; set; } = "";
    [MaxLength(120)]
    public string? Reference { get; set; }
}

public sealed class ExternalShowtime : Audited, ITenantRow
{
    public Guid TenantId { get; set; }
    [MaxLength(128)]
    public string ExternalId { get; set; } = "";
    [MaxLength(200)]
    public string Title { get; set; } = "";
    [MaxLength(100)]
    public string Room { get; set; } = "";
    [MaxLength(50)]
    public string Format { get; set; } = "";
    [MaxLength(80)]
    public string ScheduleLabel { get; set; } = "";
    [MaxLength(80)]
    public string DateLabel { get; set; } = "";
    public decimal TicketPriceCop { get; set; }
    public int AvailableSeats { get; set; }
    public int TotalSeats { get; set; }
    public string? ImageUrl { get; set; }
}

public sealed class ExternalConcession : Audited, ITenantRow
{
    public Guid TenantId { get; set; }
    [MaxLength(128)]
    public string ExternalId { get; set; } = "";
    [MaxLength(64)]
    public string Sku { get; set; } = "";
    [MaxLength(120)]
    public string Name { get; set; } = "";
    [MaxLength(100)]
    public string Category { get; set; } = "";
    public string Description { get; set; } = "";
    public decimal PriceCop { get; set; }
    public bool Available { get; set; }
    public string? ImageUrl { get; set; }
}

public sealed class SalesOrder : Audited, ITenantRow
{
    public string? SuppliesJson { get; set; }
    public Guid TenantId { get; set; }
    [MaxLength(64)]
    public string OrderNumber { get; set; } = "";
    [MaxLength(120)]
    public string CustomerName { get; set; } = "";
    [MaxLength(32)]
    public string CustomerPhone { get; set; } = "";
    [MaxLength(40)]
    public string Channel { get; set; } = "";
    [MaxLength(32)]
    public string Status { get; set; } = "";
    public decimal SubtotalCop { get; set; }
    public decimal ShippingCop { get; set; }
    public decimal TotalCop { get; set; }
    public string? Notes { get; set; }
    [MaxLength(128)]
    public string? ExternalReservationId { get; set; }
    public Guid? SaleId { get; set; }
    public Guid Version { get; set; } = Guid.NewGuid();
}

public sealed class OrderItem : Audited, ITenantRow
{
    public Guid TenantId { get; set; }
    public Guid OrderId { get; set; }
    [MaxLength(32)]
    public string Kind { get; set; } = "";
    [MaxLength(128)]
    public string ReferenceCode { get; set; } = "";
    [MaxLength(200)]
    public string Title { get; set; } = "";
    public string? Detail { get; set; }
    public int Quantity { get; set; }
    public decimal UnitPriceCop { get; set; }
    public decimal SubtotalCop { get; set; }
    public Guid? ProductId { get; set; }
    public Guid? VariantId { get; set; }
    public Guid? ShowtimeId { get; set; }
    public Guid? ConcessionId { get; set; }
}

public sealed class ShippingGuide : Audited, ITenantRow
{
    public Guid TenantId { get; set; }
    public Guid OrderId { get; set; }
    public bool RequiresShipping { get; set; }
    [MaxLength(120)]
    public string? Carrier { get; set; }
    [MaxLength(120)]
    public string? TrackingNumber { get; set; }
    public string? Address { get; set; }
    [MaxLength(120)]
    public string? City { get; set; }
}

public sealed class OrderPayment : Audited, ITenantRow
{
    public Guid TenantId { get; set; }
    public Guid OrderId { get; set; }
    [MaxLength(64)]
    public string Provider { get; set; } = "";
    [MaxLength(32)]
    public string Status { get; set; } = "";
    [MaxLength(128)]
    public string? WompiTransactionId { get; set; }
    [MaxLength(128)]
    public string? IdempotencyKey { get; set; }
    public DateTime? PaidAt { get; set; }
    [MaxLength(64)]
    public string? PaymentMethod { get; set; }
    public decimal AmountCop { get; set; }
    public int EventsCount { get; set; }
}

public sealed class PaymentEvent : Audited, ITenantRow
{
    public Guid TenantId { get; set; }
    public Guid OrderId { get; set; }
    [MaxLength(128)]
    public string IdempotencyKey { get; set; } = "";
    [MaxLength(128)]
    public string WompiTransactionId { get; set; } = "";
    [MaxLength(32)]
    public string Status { get; set; } = "";
    public long AmountInCents { get; set; }
    public DateTime ProcessedAt { get; set; }
}
