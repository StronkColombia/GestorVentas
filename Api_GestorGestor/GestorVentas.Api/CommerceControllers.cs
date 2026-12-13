using GestorVentas.Application;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace GestorVentas.Api;

[ApiController, Authorize]
public abstract class CommerceController<TInput, TDto>(ICrud<TInput, TDto> service, string resource) : Controller
{
    public override async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        string permission = resource + (HttpMethods.IsGet(Request.Method) ? ".leer" : ".escribir");
        if (!await Access.Allowed(HttpContext.RequestServices, permission))
        {
            context.Result = Forbid();
            return;
        }
        await next();
    }

    [HttpGet]
    public Task<Paged<TDto>> List([FromQuery] Page page, CancellationToken ct) => service.List(page, ct);

    [HttpGet("{id:guid}")]
    public Task<TDto> Get(Guid id, CancellationToken ct) => service.Get(id, ct);

    [HttpPost]
    public async Task<ActionResult<TDto>> Create([FromBody] TInput input, CancellationToken ct)
    {
        var result = await service.Save(null, input, ct);
        return CreatedAtAction(nameof(Get), new { id = Id(result) }, result);
    }

    protected abstract Guid Id(TDto result);

    [HttpPut("{id:guid}")]
    public Task<TDto> Update(Guid id, [FromBody] TInput input, CancellationToken ct) => service.Save(id, input, ct);

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await service.Delete(id, ct);
        return NoContent();
    }
}

[Route("api/productos")]
public sealed class ProductosController(ICrud<ProductInput, ProductDto> service)
    : CommerceController<ProductInput, ProductDto>(service, "productos")
{
    protected override Guid Id(ProductDto result) => result.Id;
}

[Route("api/clientes")]
public sealed class ClientesController(ICrud<CustomerInput, CustomerDto> service)
    : CommerceController<CustomerInput, CustomerDto>(service, "clientes")
{
    protected override Guid Id(CustomerDto result) => result.Id;
}

[Route("api/ventas")]
public sealed class VentasController(ICrud<SaleInput, SaleDto> service)
    : CommerceController<SaleInput, SaleDto>(service, "ventas")
{
    protected override Guid Id(SaleDto result) => result.Id;
}

