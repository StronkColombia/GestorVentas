namespace GestorVentas.Domain;

public abstract class Audited
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public Guid? CreatedBy { get; set; }
    public Guid? UpdatedBy { get; set; }
}

public interface ITenantRow { Guid TenantId { get; set; } }

public sealed class Company : Audited
{
    public string Name { get; set; } = "";
    public bool Active { get; set; } = true;
}

public sealed class User : Audited
{
    public string Email { get; set; } = "";
    public string PasswordHash { get; set; } = "";
}

public sealed class Member : Audited, ITenantRow
{
    public Guid TenantId { get; set; }
    public Guid UserId { get; set; }
    public Guid? RoleId { get; set; }
    public bool Owner { get; set; }
    public bool Active { get; set; } = true;
    public string Name { get; set; } = "";
}

public sealed class Role : Audited, ITenantRow
{
    public Guid TenantId { get; set; }
    public string Name { get; set; } = "";
}

public sealed class Permission : Audited, ITenantRow
{
    public Guid TenantId { get; set; }
    public string Name { get; set; } = "";
    public string Capability { get; set; } = "";
}

public sealed class Grant : Audited, ITenantRow
{
    public Guid TenantId { get; set; }
    public Guid RoleId { get; set; }
    public Guid PermissionId { get; set; }
}

public sealed class Session : Audited, ITenantRow
{
    public Guid TenantId { get; set; }
    public Guid MemberId { get; set; }
    public string TokenHash { get; set; } = "";
    public Guid FamilyId { get; set; }
    public DateTime ExpiresAt { get; set; }
    public bool Revoked { get; set; }
}

