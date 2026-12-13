using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using GestorVentas.Application;
using GestorVentas.Domain;
using GestorVentas.Infrastructure;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

namespace GestorVentas.Api;

public sealed class Tokens(IConfiguration config)
{
    public const string Issuer = "Falcrosoft.GestorVentas";
    public const string Audience = "GestorVentas.Api";
    public SymmetricSecurityKey Key { get; } = LoadKey(config["Jwt:Key"]);
    static SymmetricSecurityKey LoadKey(string? value)
    {
        var bytes = Convert.FromBase64String(value ?? throw new InvalidOperationException("Configure Jwt__Key en Base64."));
        return bytes.Length >= 32 ? new(bytes) : throw new InvalidOperationException("Jwt__Key requiere 32 bytes.");
    }
    public string Access(Member member, DateTime expiry) => new JwtSecurityTokenHandler().WriteToken(
        new JwtSecurityToken(Issuer, Audience, [
            new Claim("sub", member.UserId.ToString()), new Claim("tenant", member.TenantId.ToString())
        ], expires: expiry, signingCredentials: new SigningCredentials(Key, SecurityAlgorithms.HmacSha256)));
}

public static class Access
{
    public static readonly string[] Capabilities = ["empresas.leer", "usuarios.leer", "roles.leer", "permisos.leer",
        "productos.leer", "productos.escribir", "clientes.leer", "clientes.escribir", "ventas.leer", "ventas.escribir"];
    public static RouteHandlerBuilder Guard(this RouteHandlerBuilder route, string? capability = null)
    {
        route.RequireAuthorization();
        return route.AddEndpointFilter(async (ctx, next) =>
            await Allowed(ctx.HttpContext.RequestServices, capability) ? await next(ctx) : Results.Forbid());
    }

    public static async Task<bool> Allowed(IServiceProvider services, string? capability)
    {
        var db = services.GetRequiredService<SalesDb>();
        var scope = services.GetRequiredService<RequestScope>();
        var member = await db.Members.SingleOrDefaultAsync(m => m.UserId == scope.UserId && m.Active);
        if (member == null || !await db.Companies.AnyAsync(c => c.Active)) return false;
        return member.Owner || capability != null && await (from grant in db.Grants
            join perm in db.Permissions on grant.PermissionId equals perm.Id
            where grant.RoleId == member.RoleId && perm.Capability == capability select grant.Id).AnyAsync();
    }
}
public sealed class AuthService(SalesDb db, RequestScope scope, PasswordHasher<User> hasher, Tokens tokens)
{
    static RequestError Denied() => new(401, "Credenciales inválidas.");
    static string Hash(string value) => Convert.ToHexString(SHA256.HashData(System.Text.Encoding.UTF8.GetBytes(value)));

    public async Task<object> Login(Login input)
    {
        scope.TenantId = input.EmpresaId;
        var email = Inputs.Email(input.Email);
        var account = await (from m in db.Members join u in db.Users on m.UserId equals u.Id
            where m.Active && u.Email == email select new { Member = m, User = u }).SingleOrDefaultAsync();
        if (account == null || input.Password is not { Length: > 0 and <= 128 } || !await db.Companies.AnyAsync(c => c.Active))
            throw Denied();
        var result = hasher.VerifyHashedPassword(account.User, account.User.PasswordHash, input.Password);
        if (result == PasswordVerificationResult.Failed) throw Denied();
        scope.UserId = account.User.Id;
        if (result == PasswordVerificationResult.SuccessRehashNeeded)
            account.User.PasswordHash = hasher.HashPassword(account.User, input.Password);
        return await Issue(account.Member, Guid.NewGuid(), DateTime.UtcNow.AddDays(30));
    }

    async Task<object> Issue(Member member, Guid family, DateTime expiry)
    {
        var secret = Convert.ToHexString(RandomNumberGenerator.GetBytes(32));
        var accessExpiry = DateTime.UtcNow.AddMinutes(10);
        db.Sessions.Add(new Session { TenantId = member.TenantId, MemberId = member.Id,
            FamilyId = family, TokenHash = Hash(secret), ExpiresAt = expiry });
        await db.SaveChangesAsync();
        return new { accessToken = tokens.Access(member, accessExpiry), refreshToken = secret, expiresAt = accessExpiry };
    }

    public async Task<IResult> Renew(Refresh input, bool logout)
    {
        if (input.RefreshToken is not { Length: 64 }) throw Denied();
        var hash = Hash(input.RefreshToken);
        await using var tx = await db.Database.BeginTransactionAsync(System.Data.IsolationLevel.ReadCommitted);
        // The opaque secret identifies a session before a tenant has been authenticated.
        var session = await db.Sessions.IgnoreQueryFilters().AsNoTracking().SingleOrDefaultAsync(s => s.TokenHash == hash);
        if (session == null || session.ExpiresAt <= DateTime.UtcNow) throw Denied();
        scope.TenantId = session.TenantId;
        var member = await db.Members.SingleAsync(m => m.Id == session.MemberId);
        scope.UserId = member.UserId;
        var now = DateTime.UtcNow;
        var changed = await db.Sessions.Where(s => s.Id == session.Id && !s.Revoked)
            .ExecuteUpdateAsync(set => set.SetProperty(s => s.Revoked, true)
                .SetProperty(s => s.UpdatedAt, now).SetProperty(s => s.UpdatedBy, member.UserId));
        if (logout || changed == 0 || !member.Active || !await db.Companies.AnyAsync(c => c.Active))
        {
            await db.Sessions.Where(s => s.FamilyId == session.FamilyId && !s.Revoked)
                .ExecuteUpdateAsync(set => set.SetProperty(s => s.Revoked, true)
                    .SetProperty(s => s.UpdatedAt, now).SetProperty(s => s.UpdatedBy, member.UserId));
            await tx.CommitAsync();
            if (!logout) throw Denied();
            return Results.NoContent();
        }
        var result = await Issue(member, session.FamilyId, session.ExpiresAt);
        await tx.CommitAsync();
        return Results.Ok(result);
    }
}


