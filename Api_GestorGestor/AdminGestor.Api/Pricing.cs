using GestorVentas.Application;
using System.Text.Json;
namespace AdminGestor.Api;

public record Extra(int Amount, bool Included);
public record Pricing(decimal Margin, Extra[] Extras)
{
    static readonly string[] Labels = ["Tarjeta", "Etiqueta", "Bolsa", "Domicilio"];
    public static Pricing? Read(string? json) => json == null ? null : JsonSerializer.Deserialize<Pricing>(json);
    public string Save()
    {
        if (Margin is < 0 or > 99.99m || Extras?.Length != 4 || Extras.Any(x => x == null || x.Amount is < 0 or > 100000000))
            throw new RequestError(400, "Revisa los costos y el margen.");
        return JsonSerializer.Serialize(this);
    }
    public IEnumerable<Charge> Charges() => Extras.Select((e,i) => new Charge(Labels[i], e.Included ? 0 : e.Amount, i == 3))
        .Where(c => c.Amount > 0);
}
public record Charge(string Name, int Amount, bool Once);
