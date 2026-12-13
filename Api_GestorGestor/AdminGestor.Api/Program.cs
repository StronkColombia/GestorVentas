namespace AdminGestor.Api;

public class AdminProgram
{
    public static async Task Main(string[] args)
    {
        var app = await SalesHost.BuildAsync(WebApplication.CreateBuilder(args), includeCommerce: false);
        app.MapCatalog();
        app.MapPublicShop();
        app.MapPhotos();
        app.MapOrders();
        app.MapIncoming();
        app.MapWhatsAppCatalog();
        app.Run();
    }
}

