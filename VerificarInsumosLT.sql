-- Solo lectura. Verifica el historial aunque existan compras posteriores.
WITH expected AS (
    SELECT '5f79963a900941e1a65644b423f23ac1' AS pedido, 'LT-BOLSA-1000' AS sku, -1 AS delta
    UNION ALL SELECT '5f79963a900941e1a65644b423f23ac1', 'LT-KIT-BOLSA', -2
    UNION ALL SELECT '9bddf757e639402187630e41df5efec0', 'LT-ETIQ-100', -2
    UNION ALL SELECT '9bddf757e639402187630e41df5efec0', 'LT-BANANA-25', -2
)
SELECT e.sku, COUNT(m.Id) AS movimientos, SUM(m.QuantityDelta) AS salida,
       CASE WHEN COUNT(m.Id)=1 AND SUM(m.QuantityDelta)=e.delta THEN 'OK' ELSE 'REVISAR' END AS resultado
FROM expected e
LEFT JOIN gestorventas.product p ON p.Sku=e.sku AND p.TenantId='b16bb5ec-14b3-41ec-a287-dd8e5ade861e'
LEFT JOIN gestorventas.inventorymovement m ON m.TenantId=p.TenantId AND m.ProductId=p.Id
    AND m.Reason=CONCAT('Pedido ',e.pedido)
GROUP BY e.pedido,e.sku,e.delta;
