using GestorVentas.Application;
using Xunit;

namespace GestorVentas.Tests;

public class InputTests
{
    [Fact]
    public void EmailIsCanonical() => Assert.Equal("ana@example.org", Inputs.Email(" Ana@Example.org "));

    [Theory]
    [InlineData("")]
    [InlineData("correo")]
    public void RejectsMalformedEmail(string value) => Assert.Throws<RequestError>(() => Inputs.Email(value));

    [Theory]
    [InlineData(0, 1)]
    [InlineData(1, 101)]
    public void PageRejectsInvalidBounds(int page, int size) =>
        Assert.Throws<RequestError>(() => new Page(page, size).Offset());

    [Fact]
    public void PasswordRejectsShortInput() => Assert.Throws<RequestError>(() => Inputs.Password("breve"));
}

