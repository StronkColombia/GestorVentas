using GestorVentas.Application;
using GestorVentas.Domain;
using GestorVentas.Infrastructure;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using MySql.Data.MySqlClient;
using System.Threading.RateLimiting;

var builder = WebApplication.CreateBuilder(args);
var connection = builder.Configuration.GetConnectionString("MySql")
    ?? throw new InvalidOperationException("Falta ConnectionStrings__MySql.");
if (!string.Equals(new MySqlConnectionStringBuilder(connection).Database, "gestorventas", StringComparison.OrdinalIgnoreCase))
    throw new InvalidOperationException("Se requiere gestorventas.");

builder.WebHost.ConfigureKestrel(k => k.Limits.MaxRequestBodySize = 8192);
builder.Services.AddScoped<RequestScope>();
builder.Services.AddScoped<PasswordHasher<User>>();
builder.Services.AddDbContext<SalesDb>(o => o.UseMySQL(connection));
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = 429;
    options.AddPolicy("altas", context => RateLimitPartition.GetFixedWindowLimiter(
        context.Connection.RemoteIpAddress?.ToString() ?? "local",
        _ => new FixedWindowRateLimiterOptions { PermitLimit = 10, Window = TimeSpan.FromMinutes(1) }));
});
var app = builder.Build();
app.UseRateLimiter();

app.MapPost("/registro/pruebas", async (Bootstrap input, SalesDb db, RequestScope scope,
    PasswordHasher<User> hasher, CancellationToken ct) =>
{
    try
    {
        var company = new Company { Name = Inputs.Name(input.Empresa) };
        var user = new User { Email = Inputs.Email(input.Email) };
        var owner = Inputs.Name(input.Nombre);
        var password = Inputs.Password(input.Password);
        var plan = await db.Set<ServicePlan>().SingleOrDefaultAsync(p =>
            p.Code == "VITRIA_FREE_15" && p.BillingDays == 15 && p.PriceCop == 0, ct);
        if (plan == null) return Results.Problem(statusCode: 503, detail: "Prueba no disponible.");
        scope.TenantId = company.Id;
        scope.UserId = user.Id;
        user.PasswordHash = hasher.HashPassword(user, password);
        var start = DateTime.UtcNow;
        var settings = new StoreSettings {
            TenantId = company.Id, Slug = $"vitria-{company.Id:N}", CatalogOrigin = "own_catalog",
            Vertical = "general", PlanId = plan.Id, PlanStartedAt = start, PlanExpiresAt = start.AddDays(15),
            LocationsCount = 1, VariantesTallaColor = true, CatalogoWebPublico = false
        };
        db.AddRange(company, user, settings, new Member {
            TenantId = company.Id, UserId = user.Id, Owner = true, Active = true, Name = owner
        });
        // La restricción única de correo también cubre solicitudes simultáneas.
        await using var tx = await db.Database.BeginTransactionAsync(ct);
        await db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);
        return Results.Json(new { empresaId = company.Id, empresa = company.Name, inicio = start,
            vencimiento = settings.PlanExpiresAt }, statusCode: 201);
    }
    catch (RequestError error) { return Results.BadRequest(new { detail = error.Message }); }
    catch (DbUpdateException error) when (error.GetBaseException() is MySqlException { Number: 1062 })
    {
        return Results.Conflict(new { detail = "Este registro ya existe. Revisa tus datos o inicia sesión." });
    }
}).RequireRateLimiting("altas");

app.Run();
