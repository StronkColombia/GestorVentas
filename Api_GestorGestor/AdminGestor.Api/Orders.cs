using GestorVentas.Api;
using GestorVentas.Application;
using GestorVentas.Domain;
using GestorVentas.Infrastructure;
using Microsoft.EntityFrameworkCore;

namespace AdminGestor.Api;

public record ItemInput(Guid ProductId, Guid? VariantId, int Quantity);
public record OrderInput(string CustomerName, string CustomerPhone, List<ItemInput> Items,
    string? Notes, bool AsDraft, bool RequiresShipping, string? Address, string? City);
public record CashSale(Guid RequestId, decimal ReceivedCop, decimal ExpectedTotalCop, List<ItemInput> Items);
public record GuideInput(string? Carrier, string? TrackingNumber, string? Address, string? City);
public record StatusInput(string Status);

public static class Orders
{
    public static void MapOrders(this WebApplication app)
    {
        var tenant = app.MapGroup("/api/tenant");
        tenant.MapGet("/orders", async (SalesDb db) => new { orders = await List(db, null) }).Guard("ventas.leer");
        tenant.MapPost("/pos/cash", CashCheckout).Guard("ventas.escribir");
        tenant.MapPost("/orders", (SalesDb db, OrderInput input) => Create(db, input)).Guard("ventas.escribir");
        tenant.MapPatch("/orders/{id:guid}/status", ChangeStatus).Guard("ventas.escribir");
        tenant.MapPatch("/orders/{id:guid}/shipping-guide", async (Guid id, GuideInput input, SalesDb db) =>
        {
            var guide = await db.Set<ShippingGuide>().SingleOrDefaultAsync(g => g.OrderId == id)
                ?? throw new RequestError(404, "Pedido inexistente.");
            if (input.City?.Length > 120 || input.Carrier?.Length > 120 || input.TrackingNumber?.Length > 120)
                throw new RequestError(400, "Los campos de guía admiten hasta 120 caracteres.");
            guide.Carrier = input.Carrier;
            guide.TrackingNumber = input.TrackingNumber;
            guide.Address = input.Address;
            guide.City = input.City;
            guide.RequiresShipping = true;
            await db.SaveChangesAsync();
            return Results.Ok(guide);
        }).Guard("ventas.escribir");
        tenant.MapGet("/dashboard", async (SalesDb db) =>
        {
            var company = await db.Companies.SingleAsync();
            var settings = await db.Set<StoreSettings>().SingleOrDefaultAsync();
            var orders = db.Set<SalesOrder>();
            return new
            {
                tenant = new
                {
                    company.Id, company.Name, city = settings?.City ?? "", whatsappPhone = settings?.WhatsappPhone ?? "",
                    vertical = settings?.Vertical ?? "comercio_general", catalogOrigin = "own_catalog",
                    modules = new { variantesTallaColor = settings?.VariantesTallaColor ?? false, enviosYGuias = settings?.EnviosYGuias ?? true }
                },
                recentOrders = await List(db, null, 5),
                metrics = new
                {
                    ordersCount = await orders.CountAsync(),
                    pendingPaymentCount = await orders.CountAsync(o => o.Status == "pendiente_pago"),
                    paidSalesCop = await orders.Where(o => o.Status == "pagado" || o.Status == "completado")
                        .SumAsync(o => (decimal?)o.TotalCop) ?? 0,
                    publishedProductsCount = await db.Set<Product>().CountAsync(p => p.Published)
                }
            };
        }).Guard("ventas.leer");
    }

    static async Task<object[]> List(SalesDb db, Guid? id, int limit = 100)
    {
        var orders = await db.Set<SalesOrder>().Where(o => id == null || o.Id == id)
            .OrderByDescending(o => o.CreatedAt).Take(limit).ToListAsync();
        if (orders.Count == 0) return [];
        var keys = orders.Select(o => o.Id).ToArray();
        var items = (await db.Set<OrderItem>().Where(i => keys.Contains(i.OrderId)).ToListAsync()).ToLookup(i => i.OrderId);
        var shipping = await db.Set<ShippingGuide>().Where(s => keys.Contains(s.OrderId)).ToDictionaryAsync(s => s.OrderId);
        var payments = await db.Set<OrderPayment>().Where(p => keys.Contains(p.OrderId)).ToDictionaryAsync(p => p.OrderId);
        return orders.Select(o => (object)new
        {
            o.Id, o.OrderNumber, o.TenantId, o.CustomerName, o.CustomerPhone, o.Channel, o.Status,
            o.SubtotalCop, o.ShippingCop, o.TotalCop, o.Notes, o.CreatedAt, o.UpdatedAt, o.Version,
            items = items[o.Id], shipping = shipping.GetValueOrDefault(o.Id), payment = payments.GetValueOrDefault(o.Id)
        }).ToArray();
    }

    static async Task<object> CashCheckout(SalesDb db, CashSale input)
    {
        if (input.RequestId == Guid.Empty || input.ReceivedCop < 0 || input.ReceivedCop >= 100000000000000m ||
            decimal.Round(input.ReceivedCop, 2) != input.ReceivedCop)
            throw new RequestError(400, "Revise el efectivo recibido.");
        var signature = Convert.ToHexString(System.Security.Cryptography.SHA256.HashData(
            System.Text.Json.JsonSerializer.SerializeToUtf8Bytes(input)));
        var existing = await db.Set<OrderPayment>().SingleOrDefaultAsync(p => p.OrderId == input.RequestId);
        if (existing != null)
        {
            if (existing.IdempotencyKey != signature) throw new RequestError(409, "Esta operación ya fue utilizada.");
            return new { order = (await List(db, input.RequestId)).Single() };
        }
        return await Create(db, new OrderInput("Consumidor final", "", input.Items, null, false, false, null, null), input, signature);
    }

    internal static async Task<object> Create(SalesDb db, OrderInput input, CashSale? cash = null, string? signature = null, bool publicShop = false)
    {
        if (input.Items is not { Count: > 0 and <= 200 } || input.Items.Any(i => i == null || i.Quantity <= 0)
            || cash == null && string.IsNullOrWhiteSpace(input.CustomerPhone) || input.CustomerPhone.Length > 32 ||
            input.City?.Length > 120 || input.RequiresShipping && (string.IsNullOrWhiteSpace(input.City) || string.IsNullOrWhiteSpace(input.Address)))
            throw new RequestError(400, "Revise los productos, el teléfono y los datos de envío.");
        var order = new SalesOrder
        {
            TenantId = db.Tenant, CustomerName = Inputs.Name(input.CustomerName), CustomerPhone = input.CustomerPhone.Trim(),
            OrderNumber = Guid.NewGuid().ToString("N"), Channel = publicShop ? "shop" : cash == null ? "panel_manual" : "pos", Notes = input.Notes,
            Status = input.AsDraft ? "borrador" : "pendiente_pago"
        };
        if (cash != null)
        {
            order.Id = cash.RequestId;
            order.Status = "pagado";
        }
        db.Add(order);
        var ids = input.Items.Select(i => i.ProductId).Distinct().ToArray();
        var products = await db.Set<Product>().Where(p => ids.Contains(p.Id)).ToDictionaryAsync(p => p.Id);
        var variants = (await db.Set<ProductVariant>().Where(v => ids.Contains(v.ProductId)).ToListAsync()).ToLookup(v => v.ProductId);
        var recipes = products.ToDictionary(x => x.Key, x => Pricing.Read(x.Value.PricingJson));
        var sources = await Pricing.Sources(db, recipes.Values);
        foreach (var item in input.Items)
        {
            if (!products.TryGetValue(item.ProductId, out var product)) throw new RequestError(404, "Producto inexistente.");
            if (recipes[product.Id]?.Sellable == false) throw new RequestError(400, "Este insumo no se vende.");
            var variant = variants[product.Id].SingleOrDefault(v => v.Id == item.VariantId);
            if ((variants.Contains(product.Id) || item.VariantId.HasValue) && variant == null)
                throw new RequestError(400, "Seleccione una variante válida.");
            if (publicShop && (!product.Published || item.Quantity > (variant?.Stock ?? product.Stock) ||
                input.Items.Count(i => i.ProductId == item.ProductId && i.VariantId == item.VariantId) != 1))
                throw new RequestError(409, "Revisa la disponibilidad en el catálogo.");
            if (cash != null) Catalog.Move(db, product, variant, -item.Quantity, "Venta POS " + order.OrderNumber);
            order.SubtotalCop += product.Price * item.Quantity;
            if (order.SubtotalCop >= 100000000000000m) throw new RequestError(400, "Importe fuera de rango.");
            db.Add(new OrderItem
            {
                TenantId = db.Tenant, OrderId = order.Id, ProductId = product.Id, VariantId = variant?.Id,
                Kind = variant == null ? "producto" : "prenda", Title = product.Name, ReferenceCode = variant?.Sku ?? product.Sku,
                Detail = variant == null ? null : $"{variant.Size} / {variant.Color}",
                Quantity = item.Quantity, UnitPriceCop = product.Price, SubtotalCop = product.Price * item.Quantity
            });
        }
        var consumption = input.Items.SelectMany(i => (recipes[i.ProductId]?.Components ?? [])
            .Where(c => Pricing.Read(sources[c.ProductId].PricingJson)?.Service != true)
            .Select(c => new { c.ProductId, c.Once, Units = (long)c.Quantity * (c.Once ? 1 : i.Quantity) }))
            .GroupBy(c => c.ProductId)
            .Select(g => new { Id = g.Key, Units = g.Where(c => c.Once).Select(c => c.Units).DefaultIfEmpty().Max()
                + g.Where(c => !c.Once).Sum(c => c.Units) }).ToArray();
        if (consumption.Any(c => c.Units > sources[c.Id].Stock))
            throw new RequestError(409, "No hay suficientes insumos para este pedido.");
        order.SuppliesJson = System.Text.Json.JsonSerializer.Serialize(consumption.Select(c => new Consumption(c.Id, (int)c.Units)));
        if (cash != null) await Pricing.Consume(db, order);
        {
            var charges = input.Items.SelectMany(item =>
                (recipes[item.ProductId]?.Charges(sources) ?? [])
                .Select(c => new { c.Key, c.Name, c.Once, Amount = (decimal)c.Amount * (c.Once ? 1 : item.Quantity) }))
                .GroupBy(c => c.Key).Select(g => new { Name = g.First().Name, Amount = g.First().Once ? g.Max(x => x.Amount) : g.Sum(x => x.Amount) }).ToList();
            order.ShippingCop = charges.Sum(c => c.Amount);
            if (publicShop) order.Notes = "WhatsApp · Prueba · " + string.Join(", ", charges.Select(c => $"{c.Name} {c.Amount} COP"));
        }
        order.TotalCop = order.SubtotalCop + order.ShippingCop;
        if (order.TotalCop >= 100000000000000m) throw new RequestError(400, "Total fuera de rango.");
        if (cash != null)
        {
            if (cash.ExpectedTotalCop != order.TotalCop) throw new RequestError(409, "Los precios cambiaron. Actualice el catálogo.");
            if (cash.ReceivedCop < order.TotalCop) throw new RequestError(400, "Efectivo insuficiente.");
            order.Notes = FormattableString.Invariant($"Efectivo recibido: {cash.ReceivedCop:0.##} COP. Cambio: {cash.ReceivedCop - order.TotalCop:0.##} COP.");
        }
        db.Add(new ShippingGuide { TenantId = db.Tenant, OrderId = order.Id, RequiresShipping = input.RequiresShipping,
            Address = input.Address, City = input.City });
        db.Add(new OrderPayment { TenantId = db.Tenant, OrderId = order.Id, AmountCop = order.TotalCop,
            Provider = "manual", PaymentMethod = cash == null ? null : "EFECTIVO", IdempotencyKey = signature,
            PaidAt = cash == null ? null : DateTime.UtcNow, Status = cash != null ? "aprobado" : input.AsDraft ? "no_iniciado" : "pendiente" });
        await db.SaveChangesAsync();
        return new { order = (await List(db, order.Id)).Single() };
    }

    static async Task<object> ChangeStatus(Guid id, SalesDb db, StatusInput input)
    {
        var order = await db.Set<SalesOrder>().SingleOrDefaultAsync(o => o.Id == id)
            ?? throw new RequestError(404, "Pedido inexistente.");
        if (input.Status == order.Status) return new { order = (await List(db, id)).Single() };
        var payment = await db.Set<OrderPayment>().SingleOrDefaultAsync(p => p.OrderId == id);
        if (payment?.Provider != "manual") throw new RequestError(409, "El proveedor gestiona este pago.");
        switch (order.Status, input.Status)
        {
            case ("borrador", "pendiente_pago"):
                payment.Status = "pendiente";
                break;
            case ("pendiente_pago", "pagado"):
                var lines = await db.Set<OrderItem>().Where(i => i.OrderId == id).ToListAsync();
                foreach (var line in lines)
                {
                    var product = await db.Set<Product>().SingleAsync(p => p.Id == line.ProductId);
                    var variants = await db.Set<ProductVariant>().Where(v => v.ProductId == product.Id).ToListAsync();
                    var variant = variants.SingleOrDefault(v => v.Id == line.VariantId);
                    if (variant == null && (line.VariantId.HasValue || variants.Count > 0))
                        throw new RequestError(409, "Las variantes del producto cambiaron.");
                    Catalog.Move(db, product, variant, -line.Quantity, "Pedido " + order.OrderNumber);
                }
                await Pricing.Consume(db, order);
                payment.Status = "aprobado";
                payment.PaidAt = DateTime.UtcNow;
                break;
            case ("pagado", "completado"):
                break;
            case ("borrador" or "pendiente_pago", "cancelado"):
                payment.Status = "no_iniciado";
                break;
            default:
                throw new RequestError(409, "Cambio de estado inválido.");
        }
        order.Status = input.Status;
        order.Version = Guid.NewGuid();
        await db.SaveChangesAsync();
        return new { order = (await List(db, id)).Single() };
    }
}
