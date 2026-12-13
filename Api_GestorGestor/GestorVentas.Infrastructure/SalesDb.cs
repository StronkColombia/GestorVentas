using GestorVentas.Application;
using GestorVentas.Domain;
using Microsoft.EntityFrameworkCore;

namespace GestorVentas.Infrastructure;

public sealed partial class SalesDb(DbContextOptions<SalesDb> options, RequestScope scope) : DbContext(options)
{
    public Guid Tenant => scope.TenantId;
    public DbSet<Company> Companies => Set<Company>();
    public DbSet<User> Users => Set<User>();
    public DbSet<Member> Members => Set<Member>();
    public DbSet<Role> Roles => Set<Role>();
    public DbSet<Permission> Permissions => Set<Permission>();
    public DbSet<Grant> Grants => Set<Grant>();
    public DbSet<Session> Sessions => Set<Session>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        ConfigureCommerce(b);
        void Scoped<T>() where T : Audited, ITenantRow
        {
            var entity = b.Entity<T>();
            entity.HasQueryFilter(x => x.TenantId == Tenant);
            entity.HasOne<Company>().WithMany().HasForeignKey(x => x.TenantId).OnDelete(DeleteBehavior.Restrict);
        }
        Scoped<Member>(); Scoped<Role>(); Scoped<Permission>(); Scoped<Grant>(); Scoped<Session>();
        b.Entity<Company>().HasQueryFilter(x => x.Id == Tenant);
        b.Entity<User>().HasIndex(x => x.Email).IsUnique();
        b.Entity<User>().Property(x => x.Email).HasMaxLength(254);
        b.Entity<Member>().HasOne<User>().WithMany().HasForeignKey(x => x.UserId);
        b.Entity<Member>().HasIndex(x => new { x.TenantId, x.UserId }).IsUnique();
        b.Entity<Member>().HasOne<Role>().WithMany().HasForeignKey(x => new { x.TenantId, x.RoleId })
            .HasPrincipalKey(x => new { x.TenantId, x.Id }).OnDelete(DeleteBehavior.Restrict);
        b.Entity<Grant>().HasOne<Role>().WithMany().HasForeignKey(x => new { x.TenantId, x.RoleId })
            .HasPrincipalKey(x => new { x.TenantId, x.Id });
        b.Entity<Grant>().HasOne<Permission>().WithMany().HasForeignKey(x => new { x.TenantId, x.PermissionId })
            .HasPrincipalKey(x => new { x.TenantId, x.Id });
        b.Entity<Grant>().HasIndex(x => new { x.TenantId, x.RoleId, x.PermissionId }).IsUnique();
        b.Entity<Session>().HasOne<Member>().WithMany().HasForeignKey(x => new { x.TenantId, x.MemberId })
            .HasPrincipalKey(x => new { x.TenantId, x.Id });
        b.Entity<Session>().Property(x => x.TokenHash).HasMaxLength(64);
        b.Entity<Session>().HasIndex(x => x.TokenHash).IsUnique();
        b.Entity<Session>().HasIndex(x => x.FamilyId);
        b.Entity<Role>().Property(x => x.Name).HasMaxLength(120);
        b.Entity<Role>().HasIndex(x => new { x.TenantId, x.Name }).IsUnique();
        b.Entity<Permission>().Property(x => x.Capability).HasMaxLength(64);
        b.Entity<Permission>().HasIndex(x => new { x.TenantId, x.Capability }).IsUnique();
    }

    public override Task<int> SaveChangesAsync(CancellationToken ct = default)
    {
        foreach (var entry in ChangeTracker.Entries<Audited>().Where(e => e.State is EntityState.Added or EntityState.Modified or EntityState.Deleted))
        {
            if (entry.Entity is ITenantRow row && (Tenant == Guid.Empty || row.TenantId != Tenant))
                throw new InvalidOperationException("Escritura fuera de la empresa activa.");
            var now = DateTime.UtcNow;
            if (entry.State == EntityState.Added)
            {
                entry.Entity.CreatedAt = now;
                entry.Entity.CreatedBy = scope.UserId;
            }
            entry.Entity.UpdatedAt = now;
            entry.Entity.UpdatedBy = scope.UserId;
        }
        return base.SaveChangesAsync(ct);
    }
}


