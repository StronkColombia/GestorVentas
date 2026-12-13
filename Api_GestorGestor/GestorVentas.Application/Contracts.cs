using System.Net.Mail;

namespace GestorVentas.Application;

public sealed class RequestScope
{
    public Guid TenantId { get; set; }
    public Guid? UserId { get; set; }
}

public sealed class RequestError(int status, string message) : Exception(message)
{
    public int Status { get; } = status;
}

public static class Inputs
{
    public static string Name(string? value) =>
        value?.Trim() is { Length: > 0 and <= 120 } name ? name : throw new RequestError(400, "Nombre inválido.");

    public static string Email(string? value)
    {
        var email = value?.Trim().ToLowerInvariant();
        return email is { Length: <= 254 } && MailAddress.TryCreate(email, out var parsed) && parsed.Address == email
            ? email : throw new RequestError(400, "Correo inválido.");
    }

    public static string Password(string? value) => value is { Length: >= 12 and <= 128 }
        ? value : throw new RequestError(400, "La contraseña debe tener entre 12 y 128 caracteres.");
}

public sealed record Bootstrap(string Empresa, string Nombre, string Email, string Password);
public sealed record Login(Guid EmpresaId, string Email, string Password);
public sealed record Refresh(string RefreshToken);
public sealed record Named(string Nombre);
public sealed record CompanyEdit(string Nombre, bool Activa);
public sealed record NewMember(string Nombre, string Email, string? Password, Guid? RoleId);
public sealed record EditMember(string Nombre, Guid? RoleId, bool Activo);
public sealed record RoleInput(string Nombre, Guid[] Permisos);
public sealed record PermissionInput(string Nombre, string Capacidad);
public sealed record Page(int Pagina = 1, int Tamano = 25, string? Buscar = null, bool? Activo = null)
{
    public int Offset() => Pagina is >= 1 and <= 1000000 && Tamano is >= 1 and <= 100
        ? (Pagina - 1) * Tamano : throw new RequestError(400, "Paginación inválida.");
}

