using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Xunit;

namespace GestorVentas.Tests;

public sealed class MySqlFactAttribute : FactAttribute
{
    public MySqlFactAttribute()
    {
        if (string.IsNullOrWhiteSpace(Environment.GetEnvironmentVariable("GESTOR_TEST_MYSQL")))
            Skip = "Configure GESTOR_TEST_MYSQL con una base de pruebas dedicada.";
    }
}

public partial class SecurityApiTests
{
    sealed class Host : TestHost<Program> { }

    class TestHost<T> : WebApplicationFactory<T> where T : class
    {
        public readonly string ProvisionKey = Guid.NewGuid().ToString("N");
        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            builder.UseSetting("ConnectionStrings:MySql", Environment.GetEnvironmentVariable("GESTOR_TEST_MYSQL"));
            builder.UseSetting("Jwt:Key", Convert.ToBase64String(RandomNumberGenerator.GetBytes(32)));
            builder.UseSetting("Provisioning:Key", ProvisionKey);
            builder.UseSetting("Database:Migrate", "true");
        }
        public HttpClient Client()
        {
            var client = CreateClient();
            client.DefaultRequestHeaders.Add("X-Provisioning-Key", ProvisionKey);
            return client;
        }
    }
    record Account(Guid Tenant, string Email, string Password, string Refresh);
    static async Task<JsonElement> Json(HttpResponseMessage response)
    {
        response.EnsureSuccessStatusCode();
        return await response.Content.ReadFromJsonAsync<JsonElement>();
    }
    static async Task<Account> Register(HttpClient client)
    {
        var email = Guid.NewGuid() + "@example.org";
        var password = Guid.NewGuid().ToString("N");
        var tenant = (await Json(await client.PostAsJsonAsync("/api/empresas/registro",
            new { empresa = "Empresa", nombre = "Propietario", email, password }))).GetProperty("id").GetGuid();
        var login = await Authenticate(client, tenant, email, password);
        return new Account(tenant, email, password, login.GetProperty("refreshToken").GetString()!);
    }
    static async Task<JsonElement> Authenticate(HttpClient client, Guid empresaId, string email, string password)
    {
        var login = await Json(await client.PostAsJsonAsync("/api/auth/login", new { empresaId, email, password }));
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", login.GetProperty("accessToken").GetString());
        return login;
    }

    [MySqlFact]
    public async Task TenantCannotReadUpdateOrAssignForeignResources()
    {
        using var host = new Host();
        using var a = host.Client();
        using var b = host.Client();
        var owner = await Register(a);
        await Register(b);
        var permission = await Json(await a.PostAsJsonAsync("/api/permisos", new { nombre = "Lectura", capacidad = "usuarios.leer" }));
        var perm = permission.GetProperty("id").GetGuid();
        var role = await Json(await a.PostAsJsonAsync("/api/roles", new { nombre = "Lector", permisos = new[] { perm } }));
        var roleId = role.GetProperty("id").GetGuid();
        Assert.Equal(HttpStatusCode.NotFound, (await b.GetAsync($"/api/roles/{roleId}")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await b.DeleteAsync($"/api/permisos/{perm}")).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await b.PostAsJsonAsync("/api/roles", new { nombre = "Ajeno", permisos = new[] { perm } })).StatusCode);
        Assert.Equal(0, (await Json(await b.GetAsync("/api/roles"))).GetProperty("total").GetInt32());
        Assert.Equal(HttpStatusCode.NotFound, (await b.GetAsync($"/api/empresas/{owner.Tenant}")).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await a.GetAsync("/api/usuarios?pagina=0")).StatusCode);

        var email = Guid.NewGuid() + "@example.org";
        var password = Guid.NewGuid().ToString("N");
        var member = await Json(await a.PostAsJsonAsync("/api/usuarios", new { nombre = "Lector", email, password, roleId }));
        using var reader = host.CreateClient();
        await Authenticate(reader, owner.Tenant, email, password);
        Assert.Equal(1, (await Json(await reader.GetAsync("/api/usuarios?buscar=Lector&activo=true&tamano=1"))).GetProperty("total").GetInt32());
        Assert.Equal(HttpStatusCode.Forbidden, (await reader.GetAsync("/api/permisos")).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await reader.DeleteAsync($"/api/roles/{roleId}")).StatusCode);
        var id = member.GetProperty("id").GetGuid();
        (await a.PutAsJsonAsync($"/api/usuarios/{id}", new { nombre = "Lector", roleId, activo = false })).EnsureSuccessStatusCode();
        Assert.Equal(HttpStatusCode.Forbidden, (await reader.GetAsync("/api/usuarios")).StatusCode);
    }

    [MySqlFact]
    public async Task RefreshRotationRejectsReplayAndLogoutRevokesFamily()
    {
        using var host = new Host();
        using var client = host.Client();
        var account = await Register(client);
        Task<HttpResponseMessage> Refresh(string token) => client.PostAsJsonAsync("/api/auth/refresh", new { refreshToken = token });
        var rotated = (await Json(await Refresh(account.Refresh))).GetProperty("refreshToken").GetString()!;
        Assert.NotEqual(account.Refresh, rotated);
        Assert.Equal(HttpStatusCode.Unauthorized, (await Refresh(account.Refresh)).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await Refresh(rotated)).StatusCode);
        var login = await Authenticate(client, account.Tenant, account.Email, account.Password);
        var secret = login.GetProperty("refreshToken").GetString()!;
        (await client.PostAsJsonAsync("/api/auth/logout", new { refreshToken = secret })).EnsureSuccessStatusCode();
        Assert.Equal(HttpStatusCode.Unauthorized, (await Refresh(secret)).StatusCode);
    }

    [MySqlFact]
    public async Task SharedIdentityHasIndependentMembershipAndAuditPerCompany()
    {
        using var host = new Host();
        using var a = host.Client();
        using var b = host.Client();
        var first = await Register(a);
        var second = await Register(b);
        var linked = await Json(await b.PostAsJsonAsync("/api/usuarios", new { nombre = "Invitado", first.Email }));
        var owner = (await Json(await b.GetAsync("/api/usuarios?buscar=Propietario"))).GetProperty("items")[0];
        Assert.Equal(owner.GetProperty("userId").GetGuid(), linked.GetProperty("createdBy").GetGuid());
        Assert.Equal(second.Tenant, linked.GetProperty("tenantId").GetGuid());
        using var guest = host.CreateClient();
        await Authenticate(guest, second.Tenant, first.Email, first.Password);
        Assert.Equal(HttpStatusCode.Forbidden, (await guest.GetAsync("/api/roles")).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await a.GetAsync("/api/roles")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await a.GetAsync("/api/usuarios/" + linked.GetProperty("id").GetGuid())).StatusCode);
    }

    [MySqlFact]
    public async Task AnonymousHostExposesDocsAndReadinessAndProtectsAdministration()
    {
        using var host = new Host();
        using var client = host.CreateClient();
        foreach (var path in new[] { "/health/live", "/health/ready", "/openapi/v1.json", "/scalar/v1" })
            (await client.GetAsync(path)).EnsureSuccessStatusCode();
        var denied = await client.GetAsync("/api/usuarios");
        Assert.Equal(HttpStatusCode.Unauthorized, denied.StatusCode);
        Assert.Equal("application/problem+json", denied.Content.Headers.ContentType?.MediaType);
        Assert.Equal(HttpStatusCode.Forbidden, (await client.PostAsJsonAsync("/api/empresas/registro",
            new { empresa = "Sin llave", nombre = "A", email = "a@example.org", password = "unused" })).StatusCode);
    }
}




