using System.Security.Cryptography;
using GestorVentas.Api;
using GestorVentas.Application;
using GestorVentas.Domain;
using GestorVentas.Infrastructure;
using Microsoft.EntityFrameworkCore;
using SkiaSharp;

namespace AdminGestor.Api;

public static class Photos
{
    public const string Prefix = "/api/tenant/photos/";
    public static void MapPhotos(this WebApplication app)
    {
        var group = app.MapGroup("/api/tenant/photos");
        group.MapGet("/", (SalesDb db) => db.Set<CatalogPhoto>().OrderBy(p => p.CreatedAt)
            .Select(p => p.Id).ToListAsync()).Guard("productos.leer");
        group.MapGet("/{id:guid}", async (Guid id, SalesDb db, HttpResponse response) =>
        {
            var bytes = await db.Set<CatalogPhoto>().Where(p => p.Id == id).Select(p => p.Content).SingleOrDefaultAsync();
            response.Headers.CacheControl = "private, no-store";
            return bytes == null ? Results.NotFound() : Results.File(bytes, "image/jpeg");
        }).Guard("productos.leer");
        group.MapPost("/", Add).Guard("productos.escribir");
    }

    static async Task<IResult> Add(HttpRequest request, SalesDb db)
    {
        if (request.ContentLength is null or < 4 or > 3000000 || request.ContentType != "image/jpeg")
            return Results.BadRequest();
        using var stream = new MemoryStream();
        await request.Body.CopyToAsync(stream);
        var bytes = stream.ToArray();
        using var codec = SKCodec.Create(new MemoryStream(bytes));
        if (codec == null || codec.EncodedFormat != SKEncodedImageFormat.Jpeg ||
            codec.Info.Width > 4096 || codec.Info.Height > 4096) return Results.BadRequest();
        var digest = Convert.ToHexString(SHA256.HashData(bytes));
        var existing = await db.Set<CatalogPhoto>().Where(p => p.Digest == digest).Select(p => p.Id).SingleOrDefaultAsync();
        if (existing != Guid.Empty) return Results.Ok(existing);
        var photo = new CatalogPhoto { TenantId = db.Tenant, Content = bytes, Digest = digest };
        db.Add(photo);
        await db.SaveChangesAsync();
        return Results.Ok(photo.Id);
    }
}
