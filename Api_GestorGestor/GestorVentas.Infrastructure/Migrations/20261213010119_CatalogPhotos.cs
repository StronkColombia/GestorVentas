using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace GestorVentas.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class CatalogPhotos : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "PhotoId",
                table: "WhatsAppListing",
                type: "char(36)",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "CatalogPhoto",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "char(36)", nullable: false),
                    TenantId = table.Column<Guid>(type: "char(36)", nullable: false),
                    Digest = table.Column<string>(type: "varchar(64)", maxLength: 64, nullable: false),
                    Content = table.Column<byte[]>(type: "longblob", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    CreatedBy = table.Column<Guid>(type: "char(36)", nullable: true),
                    UpdatedBy = table.Column<Guid>(type: "char(36)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CatalogPhoto", x => x.Id);
                    table.UniqueConstraint("AK_CatalogPhoto_TenantId_Id", x => new { x.TenantId, x.Id });
                    table.ForeignKey(
                        name: "FK_CatalogPhoto_Companies_TenantId",
                        column: x => x.TenantId,
                        principalTable: "Companies",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                })
                .Annotation("MySQL:Charset", "utf8mb4");

            migrationBuilder.CreateIndex(
                name: "IX_WhatsAppListing_TenantId_PhotoId",
                table: "WhatsAppListing",
                columns: new[] { "TenantId", "PhotoId" });

            migrationBuilder.CreateIndex(
                name: "IX_CatalogPhoto_TenantId_Digest",
                table: "CatalogPhoto",
                columns: new[] { "TenantId", "Digest" },
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "FK_WhatsAppListing_CatalogPhoto_TenantId_PhotoId",
                table: "WhatsAppListing",
                columns: new[] { "TenantId", "PhotoId" },
                principalTable: "CatalogPhoto",
                principalColumns: new[] { "TenantId", "Id" },
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_WhatsAppListing_CatalogPhoto_TenantId_PhotoId",
                table: "WhatsAppListing");

            migrationBuilder.DropTable(
                name: "CatalogPhoto");

            migrationBuilder.DropIndex(
                name: "IX_WhatsAppListing_TenantId_PhotoId",
                table: "WhatsAppListing");

            migrationBuilder.DropColumn(
                name: "PhotoId",
                table: "WhatsAppListing");
        }
    }
}
