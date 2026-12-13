using System.Net;
using System.Net.Http.Json;
using GestorVentas.Application;
using Xunit;

namespace GestorVentas.Tests;

public partial class SecurityApiTests
{
    static async Task<T> Read<T>(HttpResponseMessage response)
    {
        var content = await response.Content.ReadAsStringAsync();
        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}: {content}");
        return (await response.Content.ReadFromJsonAsync<T>())!;
    }

    [MySqlFact]
    public async Task SaleCrudPreservesHistoricalPricesAndBalancesStock()
    {
        using var host = new Host();
        using var http = host.Client();
        await Register(http);
        var customer = await Read<CustomerDto>(await http.PostAsJsonAsync("/api/clientes",
            new CustomerInput("Cliente", "compras@example.org")));
        var product = await Read<ProductDto>(await http.PostAsJsonAsync("/api/productos",
            new ProductInput("SKU-1", "Artículo", 10.50m, 5)));
        var productUrl = "/api/productos/" + product.Id;
        var customerUrl = "/api/clientes/" + customer.Id;
        var updated = await Read<CustomerDto>(await http.PutAsJsonAsync(customerUrl,
            new CustomerInput("Cliente nuevo", customer.Email, customer.Version)));
        Assert.NotEqual(customer.Version, updated.Version);
        SaleInput Order(int n, Guid? version = null) => new(customer.Id, [new(product.Id, n)], version);
        var sale = await Read<SaleDto>(await http.PostAsJsonAsync("/api/ventas", Order(2)));
        var saleUrl = "/api/ventas/" + sale.Id;
        Assert.Equal(21, sale.Total);
        var stocked = await Read<ProductDto>(await http.GetAsync(productUrl));
        Assert.Equal(3, stocked.Stock);
        Assert.Equal(HttpStatusCode.Conflict, (await http.DeleteAsync(productUrl)).StatusCode);
        Assert.Equal(HttpStatusCode.Conflict, (await http.DeleteAsync(customerUrl)).StatusCode);
        await Read<ProductDto>(await http.PutAsJsonAsync(productUrl, new ProductInput(stocked.Sku, stocked.Nombre, 13, stocked.Stock, stocked.Version)));
        var edit = await Read<SaleDto>(await http.PutAsJsonAsync(saleUrl, Order(4, sale.Version)));
        Assert.Equal(42, edit.Total);
        Assert.Equal(HttpStatusCode.Conflict, (await http.PutAsJsonAsync(saleUrl, Order(1, sale.Version))).StatusCode);
        Assert.Equal(HttpStatusCode.Conflict, (await http.PutAsJsonAsync(saleUrl, Order(6, edit.Version))).StatusCode);
        Assert.Equal(1, (await Read<ProductDto>(await http.GetAsync(productUrl))).Stock);
        Assert.Equal(42, (await Read<SaleDto>(await http.GetAsync(saleUrl))).Total);
        var page = await Read<Paged<SaleDto>>(await http.GetAsync("/api/ventas?buscar=Cliente&tamano=1"));
        Assert.Single(page.Items);
        Assert.Equal(HttpStatusCode.NoContent, (await http.DeleteAsync(saleUrl)).StatusCode);
        Assert.Equal(5, (await Read<ProductDto>(await http.GetAsync(productUrl))).Stock);
        Assert.Equal(HttpStatusCode.NoContent, (await http.DeleteAsync(productUrl)).StatusCode);
        Assert.Equal(HttpStatusCode.NoContent, (await http.DeleteAsync(customerUrl)).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await http.GetAsync(saleUrl)).StatusCode);
    }

    [MySqlFact]
    public async Task CommercialPermissionsAndForeignTenantReferencesAreEnforced()
    {
        using var host = new Host();
        using var a = host.Client();
        using var b = host.Client();
        var owner = await Register(a);
        await Register(b);
        var product = await Read<ProductDto>(await a.PostAsJsonAsync("/api/productos", new ProductInput("001", "Local", 1, 3)));
        var customer = await Read<CustomerDto>(await b.PostAsJsonAsync("/api/clientes", new CustomerInput("Cliente", "b@example.org")));
        var foreign = new SaleInput(customer.Id, [new(product.Id, 1)]);
        Assert.Equal(HttpStatusCode.NotFound, (await a.PostAsJsonAsync("/api/ventas", foreign)).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await b.PostAsJsonAsync("/api/ventas", foreign)).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await b.DeleteAsync("/api/productos/" + product.Id)).StatusCode);
        Assert.Empty((await Read<Paged<ProductDto>>(await b.GetAsync("/api/productos"))).Items);
        Assert.Equal(HttpStatusCode.BadRequest, (await a.PostAsJsonAsync("/api/productos", new ProductInput("X", "X", -1, 0))).StatusCode);
        var permission = await Json(await a.PostAsJsonAsync("/api/permisos", new { nombre = "Consultar", capacidad = "productos.leer" }));
        var role = await Json(await a.PostAsJsonAsync("/api/roles", new { nombre = "Consulta", permisos = new[] {permission.GetProperty("id").GetGuid()} }));
        var email = Guid.NewGuid() + "@example.org";
        var password = Guid.NewGuid().ToString("N");
        await Json(await a.PostAsJsonAsync("/api/usuarios", new { nombre = "Consulta", email, password, roleId = role.GetProperty("id").GetGuid() }));
        await Authenticate(a, owner.Tenant, email, password);
        Assert.Single((await Read<Paged<ProductDto>>(await a.GetAsync("/api/productos"))).Items);
        Assert.Equal(HttpStatusCode.Forbidden, (await a.DeleteAsync("/api/productos/" + product.Id)).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await a.GetAsync("/api/ventas")).StatusCode);
    }
}

