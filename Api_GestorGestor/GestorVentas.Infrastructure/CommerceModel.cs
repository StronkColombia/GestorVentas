using GestorVentas.Domain;
using Microsoft.EntityFrameworkCore;

namespace GestorVentas.Infrastructure;

public sealed partial class SalesDb
{
    void ConfigureCommerce(ModelBuilder model)
    {
        void TenantTable<T>() where T : Audited, ITenantRow
        {
            var table = model.Entity<T>();
            table.HasQueryFilter(row => row.TenantId == Tenant);
            table.HasOne<Company>().WithMany().HasForeignKey(row => row.TenantId).OnDelete(DeleteBehavior.Restrict);
            table.HasAlternateKey(row => new { row.TenantId, row.Id });
        }

        TenantTable<Product>();
        TenantTable<Customer>();
        TenantTable<Sale>();
        TenantTable<SaleLine>();
        var product = model.Entity<Product>();
        product.Property(p => p.Name).HasMaxLength(120);
        product.Property(p => p.Sku).HasMaxLength(64);
        product.Property(p => p.UnitCostCop).HasPrecision(16, 2);
        model.Entity<ProductVariant>().Property(v => v.UnitCostCop).HasPrecision(16, 2);
        model.Entity<InventoryMovement>().Property(m => m.UnitCostCop).HasPrecision(16, 2);
        product.Property(p => p.Price).HasPrecision(16, 2);
        product.Property(p => p.Version).IsConcurrencyToken();
        product.HasIndex(p => new { p.TenantId, p.Sku }).IsUnique();
        var plan = model.Entity<ServicePlan>();
        plan.HasIndex(x => x.Code).IsUnique();
        model.Entity<StoreSettings>().HasOne<ServicePlan>().WithMany()
            .HasForeignKey(x => x.PlanId).OnDelete(DeleteBehavior.Restrict);
        model.Entity<ServicePlan>().Property(x => x.PriceCop).HasPrecision(16, 2);
        model.Entity<ServicePlan>().Property(x => x.SetupFeeCop).HasPrecision(16, 2);
        TenantTable<StoreSettings>();
        TenantTable<ExternalConnector>();
        TenantTable<ProductVariant>();
        TenantTable<InventoryMovement>();
        TenantTable<CatalogPhoto>();
        model.Entity<CatalogPhoto>().HasIndex(p => new { p.TenantId, p.Digest }).IsUnique();
        TenantTable<WhatsAppListing>();
        model.Entity<WhatsAppListing>().HasOne<CatalogPhoto>().WithMany()
            .HasForeignKey(l => new { l.TenantId, l.PhotoId })
            .HasPrincipalKey(p => new { p.TenantId, p.Id }).OnDelete(DeleteBehavior.Restrict);
        var listing = model.Entity<WhatsAppListing>();
        listing.Property(l => l.PriceCop).HasPrecision(16, 2);
        listing.Property(l => l.Version).IsConcurrencyToken();
        listing.HasIndex(l => new { l.TenantId, l.Phone, l.Collection, l.Name }).IsUnique();
        listing.HasOne<Product>().WithMany().HasForeignKey(l => new { l.TenantId, l.ProductId })
            .HasPrincipalKey(p => new { p.TenantId, p.Id }).OnDelete(DeleteBehavior.Restrict);
        listing.HasOne<ProductVariant>().WithMany().HasForeignKey(l => new { l.TenantId, l.ProductId, l.VariantId })
            .HasPrincipalKey(v => new { v.TenantId, v.ProductId, v.Id }).OnDelete(DeleteBehavior.Restrict);
        TenantTable<IncomingItem>();
        var incoming = model.Entity<IncomingItem>();
        incoming.Property(i => i.PriceCop).HasPrecision(16, 2);
        incoming.Property(i => i.UnitCostCop).HasPrecision(16, 2);
        incoming.Property(i => i.Version).IsConcurrencyToken();
        incoming.HasIndex(i => new { i.TenantId, i.Status, i.Sku });
        TenantTable<ExternalShowtime>();
        model.Entity<ExternalShowtime>().Property(x => x.TicketPriceCop).HasPrecision(16, 2);
        TenantTable<ExternalConcession>();
        model.Entity<ExternalConcession>().Property(x => x.PriceCop).HasPrecision(16, 2);
        TenantTable<SalesOrder>();
        model.Entity<SalesOrder>().Property(x => x.SubtotalCop).HasPrecision(16, 2);
        model.Entity<SalesOrder>().Property(x => x.ShippingCop).HasPrecision(16, 2);
        model.Entity<SalesOrder>().Property(x => x.TotalCop).HasPrecision(16, 2);
        TenantTable<OrderItem>();
        model.Entity<OrderItem>().Property(x => x.UnitPriceCop).HasPrecision(16, 2);
        model.Entity<OrderItem>().Property(x => x.SubtotalCop).HasPrecision(16, 2);
        TenantTable<ShippingGuide>();
        TenantTable<OrderPayment>();
        model.Entity<OrderPayment>().Property(x => x.AmountCop).HasPrecision(16, 2);
        TenantTable<PaymentEvent>();
        model.Entity<StoreSettings>().HasIndex(x => new { x.Slug }).IsUnique();
        model.Entity<StoreSettings>().HasIndex(x => new { x.TenantId }).IsUnique();
        model.Entity<ExternalConnector>().HasIndex(x => new { x.TenantId }).IsUnique();
        model.Entity<ProductVariant>().HasIndex(x => new { x.TenantId, x.Sku }).IsUnique();
        model.Entity<ExternalShowtime>().HasIndex(x => new { x.TenantId, x.ExternalId }).IsUnique();
        model.Entity<ExternalConcession>().HasIndex(x => new { x.TenantId, x.ExternalId }).IsUnique();
        model.Entity<SalesOrder>().HasIndex(x => new { x.TenantId, x.OrderNumber }).IsUnique();
        model.Entity<SalesOrder>().HasIndex(x => new { x.TenantId, x.SaleId }).IsUnique();
        model.Entity<ShippingGuide>().HasIndex(x => new { x.TenantId, x.OrderId }).IsUnique();
        model.Entity<OrderPayment>().HasIndex(x => new { x.TenantId, x.OrderId }).IsUnique();
        model.Entity<PaymentEvent>().HasIndex(x => new { x.TenantId, x.IdempotencyKey }).IsUnique();
        model.Entity<ProductVariant>().Property(x => x.Version).IsConcurrencyToken();
        model.Entity<SalesOrder>().Property(x => x.Version).IsConcurrencyToken();
        model.Entity<InventoryMovement>().HasIndex(x => new { x.TenantId, x.ProductId, x.CreatedAt });
        model.Entity<ProductVariant>().HasOne<Product>().WithMany()
            .HasForeignKey(x => new { x.TenantId, x.ProductId })
            .HasPrincipalKey(x => new { x.TenantId, x.Id }).OnDelete(DeleteBehavior.Restrict);
        model.Entity<InventoryMovement>().HasOne<Product>().WithMany()
            .HasForeignKey(x => new { x.TenantId, x.ProductId })
            .HasPrincipalKey(x => new { x.TenantId, x.Id }).OnDelete(DeleteBehavior.Restrict);
        model.Entity<OrderItem>().HasOne<Product>().WithMany()
            .HasForeignKey(x => new { x.TenantId, x.ProductId })
            .HasPrincipalKey(x => new { x.TenantId, x.Id }).OnDelete(DeleteBehavior.Restrict);
        model.Entity<OrderItem>().HasOne<ExternalShowtime>().WithMany()
            .HasForeignKey(x => new { x.TenantId, x.ShowtimeId })
            .HasPrincipalKey(x => new { x.TenantId, x.Id }).OnDelete(DeleteBehavior.Restrict);
        model.Entity<OrderItem>().HasOne<ExternalConcession>().WithMany()
            .HasForeignKey(x => new { x.TenantId, x.ConcessionId })
            .HasPrincipalKey(x => new { x.TenantId, x.Id }).OnDelete(DeleteBehavior.Restrict);
        model.Entity<SalesOrder>().HasOne<Sale>().WithMany()
            .HasForeignKey(x => new { x.TenantId, x.SaleId })
            .HasPrincipalKey(x => new { x.TenantId, x.Id }).OnDelete(DeleteBehavior.Restrict);
        model.Entity<OrderItem>().HasOne<SalesOrder>().WithMany()
            .HasForeignKey(x => new { x.TenantId, x.OrderId })
            .HasPrincipalKey(x => new { x.TenantId, x.Id }).OnDelete(DeleteBehavior.Restrict);
        model.Entity<ShippingGuide>().HasOne<SalesOrder>().WithMany()
            .HasForeignKey(x => new { x.TenantId, x.OrderId })
            .HasPrincipalKey(x => new { x.TenantId, x.Id }).OnDelete(DeleteBehavior.Restrict);
        model.Entity<OrderPayment>().HasOne<SalesOrder>().WithMany()
            .HasForeignKey(x => new { x.TenantId, x.OrderId })
            .HasPrincipalKey(x => new { x.TenantId, x.Id }).OnDelete(DeleteBehavior.Restrict);
        model.Entity<PaymentEvent>().HasOne<SalesOrder>().WithMany()
            .HasForeignKey(x => new { x.TenantId, x.OrderId })
            .HasPrincipalKey(x => new { x.TenantId, x.Id }).OnDelete(DeleteBehavior.Restrict);
        model.Entity<InventoryMovement>().ToTable(t => t.HasCheckConstraint("CK_InventoryMovement_Variant", "VariantId IS NULL OR ProductId IS NOT NULL"));
        model.Entity<InventoryMovement>().HasOne<ProductVariant>().WithMany()
            .HasForeignKey(x => new { x.TenantId, x.ProductId, x.VariantId })
            .HasPrincipalKey(x => new { x.TenantId, x.ProductId, x.Id }).OnDelete(DeleteBehavior.Restrict);
        model.Entity<OrderItem>().ToTable(t => t.HasCheckConstraint("CK_OrderItem_Variant", "VariantId IS NULL OR ProductId IS NOT NULL"));
        model.Entity<OrderItem>().HasOne<ProductVariant>().WithMany()
            .HasForeignKey(x => new { x.TenantId, x.ProductId, x.VariantId })
            .HasPrincipalKey(x => new { x.TenantId, x.ProductId, x.Id }).OnDelete(DeleteBehavior.Restrict);

        product.Property(x => x.Origin).HasMaxLength(32).HasDefaultValue("own_catalog");
        var customer = model.Entity<Customer>();
        customer.Property(c => c.Name).HasMaxLength(120);
        customer.Property(c => c.Email).HasMaxLength(254);
        customer.Property(c => c.Version).IsConcurrencyToken();
        customer.HasIndex(c => new { c.TenantId, c.Email }).IsUnique();
        var sale = model.Entity<Sale>();
        sale.Property(s => s.Version).IsConcurrencyToken();
        sale.HasOne<Customer>().WithMany().HasForeignKey(s => new { s.TenantId, s.CustomerId })
            .HasPrincipalKey(c => new { c.TenantId, c.Id }).OnDelete(DeleteBehavior.Restrict);
        var line = model.Entity<SaleLine>();
        line.Property(l => l.UnitPrice).HasPrecision(16, 2);
        line.HasIndex(l => new { l.TenantId, l.SaleId, l.ProductId }).IsUnique();
        line.HasOne<Product>().WithMany().HasForeignKey(l => new { l.TenantId, l.ProductId })
            .HasPrincipalKey(p => new { p.TenantId, p.Id }).OnDelete(DeleteBehavior.Restrict);
        line.HasOne<Sale>().WithMany(s => s.Lines).HasForeignKey(l => new { l.TenantId, l.SaleId })
            .HasPrincipalKey(s => new { s.TenantId, s.Id }).OnDelete(DeleteBehavior.Cascade);
    }
}

