using System.Net;
using System.Net.Http.Json;
using AdminGestor.Api;
using Xunit;

namespace GestorVentas.Tests;

public partial class SecurityApiTests
{
    [MySqlFact]
    public async Task PublicShopListsOnlyPublishedProductsAndCreatesPendingOrder()
    {
        using var host = new TestHost<AdminProgram>();
        using var admin = host.Client();
        var account = await Register(admin);
        using var guest = host.CreateClient();
        var shop = "/api/shop/" + account.Tenant;
        Assert.Equal(HttpStatusCode.NotFound, (await guest.GetAsync(shop)).StatusCode);
        var config = Microsoft.Extensions.DependencyInjection.ServiceProviderServiceExtensions
            .GetRequiredService<Microsoft.Extensions.Configuration.IConfiguration>(host.Services);
        config[$"PublicShops:{account.Tenant}:WhatsApp"] = "573000000000";
        async Task<Guid> Product(string sku, bool published)
        {
            var result = await Json(await admin.PostAsJsonAsync("/api/tenant/products", new {
                referencia = sku, name = sku, priceCop = 12000, stock = 2, published
            }));
            return result.GetProperty("product").GetProperty("id").GetGuid();
        }
        var visible = await Product("VISIBLE", true);
        var hidden = await Product("OCULTO", false);
        var catalog = await Json(await guest.GetAsync(shop));
        var item = Assert.Single(catalog.GetProperty("products").EnumerateArray());
        Assert.Equal(visible, item.GetProperty("id").GetGuid());
        Assert.False(item.TryGetProperty("unitCostCop", out _));
        object Request(Guid id) => new { name = "Cliente", phone = "3000000000",
            items = new[] { new { productId = id, quantity = 1 } } };
        Assert.Equal(HttpStatusCode.Conflict, (await guest.PostAsJsonAsync(shop+"/orders", Request(hidden))).StatusCode);
        var receipt = (await Json(await guest.PostAsJsonAsync(shop+"/orders", Request(visible)))).GetProperty("order");
        Assert.Equal("pendiente_pago", receipt.GetProperty("status").GetString());
        var saved = Assert.Single((await Json(await admin.GetAsync("/api/tenant/orders"))).GetProperty("orders").EnumerateArray());
        Assert.Equal("shop", saved.GetProperty("channel").GetString());
        Assert.Equal(receipt.GetProperty("id").GetGuid(), saved.GetProperty("id").GetGuid());
    }

    [MySqlFact]
    public async Task CashCheckoutChargesOnceAndRejectsInsufficientCash()
    {
        using var host = new TestHost<AdminProgram>();
        using var client = host.Client();
        await Register(client);
        const string products = "/api/tenant/products";
        const string checkout = "/api/tenant/pos/cash";
        var created = await Json(await client.PostAsJsonAsync(products, new {
            referencia = "POS", name = "Camisa", priceCop = 10000, stock = 1
        }));
        var product = created.GetProperty("product").GetProperty("id").GetGuid();
        var key = Guid.NewGuid();
        object Sale(Guid requestId, int receivedCop) => new { requestId, receivedCop, expectedTotalCop = 10000,
            items = new[] { new { productId = product, quantity = 1 } } };
        Assert.Equal(HttpStatusCode.BadRequest, (await client.PostAsJsonAsync(checkout, Sale(key, 9000))).StatusCode);
        for (var i = 0; i < 2; i++)
        {
            var result = (await Json(await client.PostAsJsonAsync(checkout, Sale(key, 12000)))).GetProperty("order");
            Assert.Equal(key, result.GetProperty("id").GetGuid());
            Assert.Equal("pagado", result.GetProperty("status").GetString());
            Assert.Equal("EFECTIVO", result.GetProperty("payment").GetProperty("paymentMethod").GetString());
            Assert.Contains("Cambio: 2000 COP", result.GetProperty("notes").GetString());
        }
        Assert.Equal(HttpStatusCode.Conflict, (await client.PostAsJsonAsync(checkout, Sale(Guid.NewGuid(), 12000))).StatusCode);
        Assert.Single((await Json(await client.GetAsync("/api/tenant/orders"))).GetProperty("orders").EnumerateArray());
    }

    [MySqlFact]
    public async Task IncomingStockRequiresReceiptAndDoesNotPublishOrDuplicate()
    {
        using var host = new TestHost<AdminProgram>();
        using var client = host.Client();
        await Register(client);
        const string path = "/api/tenant/incoming";
        var id = Guid.NewGuid();
        var entry = await Json(await client.PostAsJsonAsync(path, new {
            id, sku = "PJ", name = "Pijama", quantity = 2, size = "S", color = "Azul",
            unitCostCop = 12000, priceCop = 30000
        }));
        const string valueUrl = "/api/tenant/inventory/value";
        var before = await Json(await client.GetAsync(valueUrl));
        Assert.Equal(24000m, before.GetProperty("incoming").GetProperty("costCop").GetDecimal());
        Assert.Equal(0, before.GetProperty("available").GetProperty("units").GetInt32());
        var action = new { version = entry.GetProperty("version") };
        const string products = "/api/tenant/products";
        Assert.Empty((await Json(await client.GetAsync(products))).GetProperty("products").EnumerateArray());
        using var other = host.Client();
        await Register(other);
        var receive = $"{path}/{id}/receive";
        Assert.Equal(HttpStatusCode.NotFound, (await other.PostAsJsonAsync(receive, action)).StatusCode);
        await Json(await client.PostAsJsonAsync(receive, action));
        Assert.Equal(HttpStatusCode.Conflict, (await client.PostAsJsonAsync(receive, action)).StatusCode);
        var product = (await Json(await client.GetAsync(products))).GetProperty("products")[0];
        await Json(await client.PostAsJsonAsync(products, new { referencia = "SIN", name = "Sin costo", stock = 1, priceCop = 5000 }));
        var after = await Json(await client.GetAsync(valueUrl));
        var stock = after.GetProperty("available");
        Assert.Equal(0, after.GetProperty("incoming").GetProperty("units").GetInt32());
        Assert.Equal(3, stock.GetProperty("units").GetInt32());
        Assert.Equal(2, stock.GetProperty("profitUnits").GetInt32());
        Assert.Equal(24000m, stock.GetProperty("costCop").GetDecimal());
        Assert.Equal(65000m, stock.GetProperty("saleCop").GetDecimal());
        Assert.Equal(36000m, stock.GetProperty("profitCop").GetDecimal());
        Assert.False(product.GetProperty("published").GetBoolean());
        Assert.Equal(2, product.GetProperty("stock").GetInt32());
        Assert.Equal(30000m, product.GetProperty("priceCop").GetDecimal());
        Assert.Equal(12000m, product.GetProperty("variants")[0].GetProperty("unitCostCop").GetDecimal());
    }

    [MySqlFact]
    public async Task AdminCatalogAndManualOrderAreScopedAndChargeStockOnce()
    {
        using var host = new TestHost<AdminProgram>();
        using var client = host.Client();
        const string products = "/api/tenant/products";
        const string orders = "/api/tenant/orders";
        Assert.Equal(HttpStatusCode.Unauthorized, (await client.GetAsync(products)).StatusCode);
        await Json(await client.GetAsync("/openapi/v1.json"));
        await Register(client);
        var result = await Json(await client.PostAsJsonAsync(products, new
        {
            referencia = "CAM", name = "Camisa", priceCop = 50000, published = true,
            variants = new[] { new { sku = "CAM-M", talla = "M", color = "Azul", stock = 4 } }
        }));
        var product = result.GetProperty("product");
        var id = product.GetProperty("id").GetGuid();
        var variantId = product.GetProperty("variants")[0].GetProperty("id").GetGuid();
        var adjustment = new { variantId, quantityDelta = 1, reason = "Entrada", version = product.GetProperty("version") };
        await Json(await client.PostAsJsonAsync($"{products}/{id}/inventory", adjustment));
        Assert.Equal(HttpStatusCode.Conflict, (await client.PostAsJsonAsync($"{products}/{id}/inventory", adjustment)).StatusCode);
        var pdf = await client.GetByteArrayAsync("/api/tenant/catalog.pdf");
        Assert.True(pdf.AsSpan().StartsWith("%PDF-"u8));
        var created = await Json(await client.PostAsJsonAsync(orders, new
        {
            customerName = "Prueba", customerPhone = "3000000000",
            items = new[] { new { productId = id, variantId, quantity = 2 } }
        }));
        var orderId = created.GetProperty("order").GetProperty("id").GetGuid();
        for (int i = 0; i < 2; i++)
            await Json(await client.PatchAsJsonAsync($"{orders}/{orderId}/status", new { status = "pagado" }));
        var list = await Json(await client.GetAsync(products));
        Assert.Equal(3, list.GetProperty("products")[0].GetProperty("stock").GetInt32());
        var dashboard = await Json(await client.GetAsync("/api/tenant/dashboard"));
        Assert.Equal(100000m, dashboard.GetProperty("metrics").GetProperty("paidSalesCop").GetDecimal());
        await Register(client);
        Assert.Empty((await Json(await client.GetAsync(products))).GetProperty("products").EnumerateArray());
        Assert.Equal(HttpStatusCode.NotFound, (await client.PatchAsJsonAsync($"{products}/{id}", new { published = false })).StatusCode);
    }
}
