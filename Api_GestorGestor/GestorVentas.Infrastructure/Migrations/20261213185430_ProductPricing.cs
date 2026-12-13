using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace GestorVentas.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class ProductPricing : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "PricingJson",
                table: "Product",
                type: "longtext",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "PricingJson",
                table: "Product");
        }
    }
}
