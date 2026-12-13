using System.Security.Cryptography;
using System.Text;
using GestorVentas.Application;
using GestorVentas.Domain;
using GestorVentas.Infrastructure;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace GestorVentas.Api;

public static class Administration
{
    static RequestError Missing() => new(404, "Recurso inexistente.");
    static async Task<object> List<T>(IQueryable<T> query, Page page)
    {
        var offset = page.Offset();
        return new { total = await query.CountAsync(), page.Pagina, page.Tamano,
            items = await query.Skip(offset).Take(page.Tamano).ToListAsync() };
    }

    public static void MapAdministration(this WebApplication app)
    {
        var companies = app.MapGroup("/api/empresas");
        companies.MapPost("/registro", async (Bootstrap input, HttpRequest request, IConfiguration config,
            SalesDb db, RequestScope scope, PasswordHasher<User> hasher) =>
        {
            var key = config["Provisioning:Key"];
            if (string.IsNullOrEmpty(key) || !CryptographicOperations.FixedTimeEquals(
                SHA256.HashData(Encoding.UTF8.GetBytes(key)),
                SHA256.HashData(Encoding.UTF8.GetBytes(request.Headers["X-Provisioning-Key"].ToString()))))
                return Results.Forbid();
            var user = NewUser(input.Email, input.Password, hasher);
            db.Users.Add(user);
            scope.UserId = user.Id;
            return await CreateCompany(input.Empresa, input.Nombre, db, scope);
        });
        companies.MapPost("/", (Named input, SalesDb db, RequestScope scope) =>
            CreateCompany(input.Nombre, "Administrador", db, scope)).Guard();
        companies.MapGet("/", async ([AsParameters] Page page, SalesDb db, RequestScope scope) =>
        {
            // This directory only lists companies that the caller personally belongs to.
            var query = from c in db.Companies.IgnoreQueryFilters()
                        join m in db.Members.IgnoreQueryFilters() on c.Id equals m.TenantId
                        where m.UserId == scope.UserId && m.Active select c;
            if (page.Activo is bool active) query = query.Where(c => c.Active == active);
            if (page.Buscar != null) query = query.Where(c => c.Name.Contains(page.Buscar));
            return await List(query.OrderBy(c => c.Name).ThenBy(c => c.Id), page);
        }).Guard("empresas.leer");
        companies.MapGet("/{id:guid}", async (Guid id, SalesDb db) =>
            await db.Companies.SingleOrDefaultAsync(c => c.Id == id) ?? throw Missing()).Guard("empresas.leer");
        companies.MapPut("/{id:guid}", async (Guid id, CompanyEdit input, SalesDb db) =>
        {
            var c = await db.Companies.SingleOrDefaultAsync(c => c.Id == id) ?? throw Missing();
            c.Name = Inputs.Name(input.Nombre);
            c.Active = input.Activa;
            await db.SaveChangesAsync();
            return Results.NoContent();
        }).Guard();

        var users = app.MapGroup("/api/usuarios");
        users.MapGet("/", async ([AsParameters] Page page, SalesDb db) =>
        {
            var query = from m in db.Members join u in db.Users on m.UserId equals u.Id
                select new { m.Id, m.UserId, m.Name, u.Email, m.RoleId, m.Active, m.Owner };
            if (page.Buscar != null) query = query.Where(m => m.Name.Contains(page.Buscar) || m.Email.Contains(page.Buscar));
            if (page.Activo is bool active) query = query.Where(m => m.Active == active);
            return await List(query.OrderBy(m => m.Name).ThenBy(m => m.Id), page);
        }).Guard("usuarios.leer");
        users.MapGet("/{id:guid}", async (Guid id, SalesDb db) =>
            await (from m in db.Members join u in db.Users on m.UserId equals u.Id where m.Id == id
            select new { m.Id, m.UserId, m.Name, u.Email, m.RoleId, m.Active, m.Owner, m.CreatedAt, m.UpdatedAt })
                .SingleOrDefaultAsync() ?? throw Missing()).Guard("usuarios.leer");
        users.MapPost("/", async (NewMember input, PasswordHasher<User> hasher, SalesDb db) =>
        {
            var email = Inputs.Email(input.Email);
            User user;
            if (input.Password != null)
            {
                user = NewUser(email, input.Password, hasher);
                db.Users.Add(user);
            }
            else
                user = await db.Users.SingleOrDefaultAsync(u => u.Email == email) ?? throw Missing();
            var member = new Member { Name = Inputs.Name(input.Nombre), RoleId = await CheckRole(input.RoleId, db),
                TenantId = db.Tenant, UserId = user.Id };
            db.Members.Add(member);
            await db.SaveChangesAsync();
            return Results.Created($"/api/usuarios/{member.Id}", member);
        }).Guard();
        users.MapPut("/{id:guid}", async (Guid id, EditMember input, SalesDb db) =>
        {
            var member = await db.Members.SingleOrDefaultAsync(m => m.Id == id) ?? throw Missing();
            if (member.Owner && (!input.Activo || input.RoleId != null))
                throw new RequestError(409, "El propietario debe permanecer activo y conservar su acceso.");
            member.Name = Inputs.Name(input.Nombre);
            member.Active = input.Activo;
            member.RoleId = await CheckRole(input.RoleId, db);
            if (!member.Active)
                foreach (var s in await db.Sessions.Where(s => s.MemberId == id && !s.Revoked).ToListAsync()) s.Revoked = true;
            await db.SaveChangesAsync();
            return Results.NoContent();
        }).Guard();

        var roles = app.MapGroup("/api/roles");
        roles.MapGet("/", async ([AsParameters] Page page, SalesDb db) =>
        {
            var query = db.Roles.AsQueryable();
            if (page.Buscar != null) query = query.Where(r => r.Name.Contains(page.Buscar));
            return await List(query.OrderBy(r => r.Name).ThenBy(r => r.Id), page);
        }).Guard("roles.leer");
        roles.MapGet("/{id:guid}", async (Guid id, SalesDb db) =>
        {
            var role = await db.Roles.SingleOrDefaultAsync(r => r.Id == id) ?? throw Missing();
            return new { role, permisos = await db.Grants.Where(g => g.RoleId == id).Select(g => g.PermissionId).ToListAsync() };
        }).Guard("roles.leer");
        roles.MapPost("/", (RoleInput input, SalesDb db) => SaveRole(null, input, db)).Guard();
        roles.MapPut("/{id:guid}", (Guid id, RoleInput input, SalesDb db) => SaveRole(id, input, db)).Guard();
        roles.MapDelete("/{id:guid}", async (Guid id, SalesDb db) =>
        {
            db.Remove(await db.Roles.SingleOrDefaultAsync(r => r.Id == id) ?? throw Missing());
            await db.SaveChangesAsync();
            return Results.NoContent();
        }).Guard();

        var permissions = app.MapGroup("/api/permisos");
        permissions.MapGet("/capacidades", () => Access.Capabilities).Guard("permisos.leer");
        permissions.MapGet("/", async ([AsParameters] Page page, SalesDb db) =>
        {
            var query = db.Permissions.AsQueryable();
            if (page.Buscar != null) query = query.Where(p => p.Name.Contains(page.Buscar) || p.Capability.Contains(page.Buscar));
            return await List(query.OrderBy(p => p.Name).ThenBy(p => p.Id), page);
        }).Guard("permisos.leer");
        permissions.MapGet("/{id:guid}", async (Guid id, SalesDb db) =>
            await db.Permissions.SingleOrDefaultAsync(p => p.Id == id) ?? throw Missing()).Guard("permisos.leer");
        permissions.MapPost("/", (PermissionInput input, SalesDb db) => SavePermission(null, input, db)).Guard();
        permissions.MapPut("/{id:guid}", (Guid id, PermissionInput input, SalesDb db) => SavePermission(id, input, db)).Guard();
        permissions.MapDelete("/{id:guid}", async (Guid id, SalesDb db) =>
        {
            db.Remove(await db.Permissions.SingleOrDefaultAsync(p => p.Id == id) ?? throw Missing());
            await db.SaveChangesAsync();
            return Results.NoContent();
        }).Guard();
    }

    static async Task<IResult> SavePermission(Guid? id, PermissionInput input, SalesDb db)
    {
        if (!Access.Capabilities.Contains(input.Capacidad)) throw new RequestError(400, "Capacidad desconocida.");
        var permission = id == null ? new Permission { TenantId = db.Tenant }
            : await db.Permissions.SingleOrDefaultAsync(p => p.Id == id) ?? throw Missing();
        permission.Name = Inputs.Name(input.Nombre);
        permission.Capability = input.Capacidad;
        if (id == null) db.Add(permission);
        await db.SaveChangesAsync();
        return id == null ? Results.Created($"/api/permisos/{permission.Id}", permission) : Results.NoContent();
    }

    static async Task<IResult> SaveRole(Guid? id, RoleInput input, SalesDb db)
    {
        var ids = input.Permisos?.Distinct().ToArray() ?? throw new RequestError(400, "Indique los permisos.");
        if (ids.Length > Access.Capabilities.Length || (ids.Length > 0 && await db.Permissions.CountAsync(p => ids.Contains(p.Id)) != ids.Length))
            throw new RequestError(400, "Permiso inválido para la empresa.");
        var role = id == null ? new Role { TenantId = db.Tenant }
            : await db.Roles.SingleOrDefaultAsync(r => r.Id == id) ?? throw Missing();
        role.Name = Inputs.Name(input.Nombre);
        if (id == null) db.Add(role);
        var existing = await db.Grants.Where(g => g.RoleId == role.Id).ToListAsync();
        db.RemoveRange(existing.Where(g => !ids.Contains(g.PermissionId)));
        foreach (var perm in ids.Except(existing.Select(g => g.PermissionId)))
            db.Add(new Grant { TenantId = db.Tenant, RoleId = role.Id, PermissionId = perm });
        await db.SaveChangesAsync();
        return id == null ? Results.Created($"/api/roles/{role.Id}", role) : Results.NoContent();
    }

    static async Task<Guid?> CheckRole(Guid? id, SalesDb db) =>
        id == null || await db.Roles.AnyAsync(r => r.Id == id) ? id : throw Missing();

    static User NewUser(string email, string? password, PasswordHasher<User> hasher)
    {
        var user = new User { Email = Inputs.Email(email) };
        user.PasswordHash = hasher.HashPassword(user, Inputs.Password(password));
        return user;
    }

    static async Task<IResult> CreateCompany(string name, string ownerName, SalesDb db, RequestScope scope)
    {
        var company = new Company { Name = Inputs.Name(name) };
        scope.TenantId = company.Id;
        db.Add(company);
        db.Add(new Member { TenantId = company.Id, UserId = scope.UserId!.Value, Owner = true, Name = Inputs.Name(ownerName) });
        await db.SaveChangesAsync();
        return Results.Created($"/api/empresas/{company.Id}", company);
    }
}

