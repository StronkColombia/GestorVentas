using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace GestorVentas.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class WhatsAppCatalog : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "WhatsAppListing",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "char(36)", nullable: false),
                    TenantId = table.Column<Guid>(type: "char(36)", nullable: false),
                    Phone = table.Column<string>(type: "varchar(32)", maxLength: 32, nullable: false),
                    Name = table.Column<string>(type: "varchar(120)", maxLength: 120, nullable: false),
                    Collection = table.Column<string>(type: "varchar(120)", maxLength: 120, nullable: false),
                    Detail = table.Column<string>(type: "longtext", nullable: false),
                    PriceCop = table.Column<decimal>(type: "decimal(16,2)", precision: 16, scale: 2, nullable: false),
                    ProductId = table.Column<Guid>(type: "char(36)", nullable: true),
                    VariantId = table.Column<Guid>(type: "char(36)", nullable: true),
                    Version = table.Column<Guid>(type: "char(36)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    CreatedBy = table.Column<Guid>(type: "char(36)", nullable: true),
                    UpdatedBy = table.Column<Guid>(type: "char(36)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_WhatsAppListing", x => x.Id);
                    table.UniqueConstraint("AK_WhatsAppListing_TenantId_Id", x => new { x.TenantId, x.Id });
                    table.ForeignKey(
                        name: "FK_WhatsAppListing_Companies_TenantId",
                        column: x => x.TenantId,
                        principalTable: "Companies",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_WhatsAppListing_ProductVariant_TenantId_ProductId_VariantId",
                        columns: x => new { x.TenantId, x.ProductId, x.VariantId },
                        principalTable: "ProductVariant",
                        principalColumns: new[] { "TenantId", "ProductId", "Id" },
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_WhatsAppListing_Product_TenantId_ProductId",
                        columns: x => new { x.TenantId, x.ProductId },
                        principalTable: "Product",
                        principalColumns: new[] { "TenantId", "Id" },
                        onDelete: ReferentialAction.Restrict);
                })
                .Annotation("MySQL:Charset", "utf8mb4");

            migrationBuilder.CreateIndex(
                name: "IX_WhatsAppListing_TenantId_Phone_Collection_Name",
                table: "WhatsAppListing",
                columns: new[] { "TenantId", "Phone", "Collection", "Name" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_WhatsAppListing_TenantId_ProductId_VariantId",
                table: "WhatsAppListing",
                columns: new[] { "TenantId", "ProductId", "VariantId" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "WhatsAppListing");
        }
    }
}
