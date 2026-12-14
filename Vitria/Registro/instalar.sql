USE gestorventas;
-- Ejecutar una vez como administrador. Mantener event_scheduler en ON.
INSERT INTO ServicePlan
(Id, Code, Name, PriceCop, BillingDays, MaxResponses, MaxLocations, MaxUsers, VatIncluded,
 SetupFeeCop, Summary, Disclaimer, CreatedAt, UpdatedAt)
SELECT UUID(), 'VITRIA_FREE_15', 'Vitria Free', 0, 15, 0, 1, 1, 1, 0,
       'Prueba de 15 días', 'Sin renovación automática', UTC_TIMESTAMP(6), UTC_TIMESTAMP(6)
WHERE NOT EXISTS (SELECT 1 FROM ServicePlan WHERE Code='VITRIA_FREE_15');

CREATE EVENT IF NOT EXISTS vitria_expirar_pruebas
ON SCHEDULE EVERY 1 SECOND
DO UPDATE Companies c
   JOIN StoreSettings s ON s.TenantId=c.Id
   JOIN ServicePlan p ON p.Id=s.PlanId
   SET c.Active=0, c.UpdatedAt=UTC_TIMESTAMP(6)
   WHERE p.Code='VITRIA_FREE_15' AND c.Active=1 AND s.PlanExpiresAt<=UTC_TIMESTAMP(6);
