using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace GestorVentas.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class InventoryCosts : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<decimal>(
                name: "UnitCostCop",
                table: "ProductVariant",
                type: "decimal(16,2)",
                precision: 16,
                scale: 2,
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "UnitCostCop",
                table: "Product",
                type: "decimal(16,2)",
                precision: 16,
                scale: 2,
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "UnitCostCop",
                table: "InventoryMovement",
                type: "decimal(16,2)",
                precision: 16,
                scale: 2,
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "UnitCostCop",
                table: "ProductVariant");

            migrationBuilder.DropColumn(
                name: "UnitCostCop",
                table: "Product");

            migrationBuilder.DropColumn(
                name: "UnitCostCop",
                table: "InventoryMovement");
        }
    }
}
