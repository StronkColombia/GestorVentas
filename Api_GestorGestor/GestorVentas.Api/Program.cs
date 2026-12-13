using GestorVentas.Api;
using GestorVentas.Application;
using GestorVentas.Infrastructure;
using GestorVentas.Domain;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Diagnostics.HealthChecks;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using MySql.Data.MySqlClient;
using Scalar.AspNetCore;

var app = await SalesHost.BuildAsync(WebApplication.CreateBuilder(args), includeCommerce: true);
app.Run();

public static class SalesHost
{
    public static async Task<WebApplication> BuildAsync(WebApplicationBuilder builder, bool includeCommerce)
    {
        builder.Logging.ClearProviders();
        builder.Logging.AddJsonConsole();
        builder.Services.AddProblemDetails();
        builder.Services.AddScoped<RequestScope>();
        builder.Services.AddScoped<AuthService>();
        builder.Services.AddScoped<PasswordHasher<User>>();
        builder.Services.AddOptions<PasswordHasherOptions>().Configure(o => o.IterationCount = 210000);
        var cs = builder.Configuration.GetConnectionString("MySql");
        if (cs == null && builder.Configuration["Database:Host"] is string host)
            cs = new MySqlConnectionStringBuilder {
                Server = host, Database = builder.Configuration["Database:Name"],
                UserID = builder.Configuration["Database:User"], Password = builder.Configuration["Database:Password"]
            }.ConnectionString;
        if (string.IsNullOrWhiteSpace(cs)) throw new InvalidOperationException("Configure ConnectionStrings__MySql.");
        builder.Services.AddDbContext<SalesDb>(o => o.UseMySQL(cs));
        var tokens = new Tokens(builder.Configuration);
        builder.Services.AddSingleton(tokens);
        builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(o =>
        {
            o.MapInboundClaims = false;
            o.TokenValidationParameters = new TokenValidationParameters
            {
                ValidIssuer = Tokens.Issuer, ValidAudience = Tokens.Audience, IssuerSigningKey = tokens.Key,
                ValidateIssuerSigningKey = true, ValidateIssuer = true, ValidateAudience = true, ValidateLifetime = true,
                ValidAlgorithms = [SecurityAlgorithms.HmacSha256], ClockSkew = TimeSpan.FromSeconds(10)
            };
        });
        builder.Services.AddAuthorization();
        if (includeCommerce) builder.Services.AddControllers();
        builder.Services.AddScoped<ICrud<ProductInput, ProductDto>, ProductService>();
        builder.Services.AddScoped<ICrud<CustomerInput, CustomerDto>, CustomerService>();
        builder.Services.AddScoped<ICrud<SaleInput, SaleDto>, SaleService>();
        builder.Services.AddOpenApi(o => o.AddDocumentTransformer((doc, _, _) =>
        {
            doc.Components ??= new();
            doc.Components.SecuritySchemes = new Dictionary<string, IOpenApiSecurityScheme>
            {
                ["Bearer"] = new OpenApiSecurityScheme { Type = SecuritySchemeType.Http, Scheme = "bearer", BearerFormat = "JWT" }
            };
            doc.Security = [new OpenApiSecurityRequirement { [new OpenApiSecuritySchemeReference("Bearer", doc)] = [] }];
            return Task.CompletedTask;
        }));
        builder.Services.AddHealthChecks().AddCheck<DatabaseHealth>("mysql", tags: ["ready"]);
        builder.Services.AddRateLimiter(options =>
        {
            options.RejectionStatusCode = 429;
            options.AddPolicy("public-orders", ctx => System.Threading.RateLimiting.RateLimitPartition.GetFixedWindowLimiter(
                ctx.Connection.RemoteIpAddress?.ToString() ?? "unknown",
                _ => new System.Threading.RateLimiting.FixedWindowRateLimiterOptions
                {
                    PermitLimit = 20, Window = TimeSpan.FromMinutes(1), QueueLimit = 0
                }));
        });
        var app = builder.Build();
        app.UseRateLimiter();
        app.UseExceptionHandler(error => error.Run(async ctx =>
        {
            var ex = ctx.Features.Get<IExceptionHandlerFeature>()?.Error;
            var status = ex switch {
                RequestError e => e.Status, BadHttpRequestException e => e.StatusCode,
                DbUpdateConcurrencyException => 409,
                DbUpdateException { InnerException: MySqlException { Number: 1062 or 1451 or 1452 } } => 409,
                _ => 500
            };
            await Results.Problem(title: ex is RequestError ? ex.Message : null, statusCode: status).ExecuteAsync(ctx);
        }));
        app.UseStatusCodePages();
        app.UseAuthentication();
        app.UseAuthorization();
        app.Use(async (ctx, next) =>
        {
            var scope = ctx.RequestServices.GetRequiredService<RequestScope>();
            if (ctx.User.Identity?.IsAuthenticated == true)
            {
                scope.UserId = Guid.Parse(ctx.User.FindFirst("sub")!.Value);
                scope.TenantId = Guid.Parse(ctx.User.FindFirst("tenant")!.Value);
            }
            await next();
        });
        app.MapHealthChecks("/health/live", new HealthCheckOptions { Predicate = _ => false });
        app.MapHealthChecks("/health/ready", new HealthCheckOptions { Predicate = c => c.Tags.Contains("ready") });
        app.MapOpenApi();
        app.MapScalarApiReference();
        app.MapPost("/api/auth/login", (Login input, AuthService auth) => auth.Login(input));
        app.MapPost("/api/auth/refresh", (Refresh input, AuthService auth) => auth.Renew(input, false));
        app.MapPost("/api/auth/logout", (Refresh input, AuthService auth) => auth.Renew(input, true));
        app.MapAdministration();
        if (includeCommerce) app.MapControllers();
        if (builder.Configuration.GetValue<bool>("Database:Migrate"))
        {
            using var migrationScope = app.Services.CreateScope();
            await migrationScope.ServiceProvider.GetRequiredService<SalesDb>().Database.MigrateAsync();
        }
        return app;
    }
}

public sealed class DatabaseHealth(SalesDb db) : IHealthCheck
{
    public async Task<HealthCheckResult> CheckHealthAsync(HealthCheckContext context, CancellationToken ct)
        => await db.Database.CanConnectAsync(ct) ? HealthCheckResult.Healthy() : HealthCheckResult.Unhealthy();
}

public partial class Program { }





