/**
 * ============================================================================
 * MEGASHOP - MONGODB 7.0 SCRIPT 10: CONSULTAS DE EVALUACION (5 REQUERIDAS)
 * Bases de Datos no Relacionales | Zegel (Ciclo 2026-II)
 * ============================================================================
 * 1. Busqueda de pedidos por cliente
 * 2. Busqueda de pedidos por rango de fechas
 * 3. Agregacion simple (ventas por distrito)
 * 4. Actualizacion de un pedido
 * 5. Eliminacion segura de un pedido de prueba
 *
 * Requiere haber ejecutado 09_seed_200_registros.js
 * Ejecutar:
 *   docker exec -i mongo-megashop mongosh -u admin -p zegel2026 \
 *     --authenticationDatabase admin --quiet < 02-mongodb/10_consultas_evaluacion.js
 * ============================================================================
 */

db = db.getSiblingDB("megashop_db");

print("\n" + "=".repeat(75));
print("MEGASHOP - CONSULTAS DE EVALUACION");
print("=".repeat(75));

// ============================================================================
// 1. BUSQUEDA POR CLIENTE
// ============================================================================
const clienteId = "CLI-10007";
const totalCliente = db.pedidos.countDocuments({ cliente_id: clienteId });
print(`\n[1] Pedidos del cliente ${clienteId} (total: ${totalCliente}, mostrando 5):`);

db.pedidos.find(
  { cliente_id: clienteId },
  { _id: 0, numero_orden: 1, estado: 1, total: 1, fecha_creacion: 1, "ubicacion.distrito": 1 }
).sort({ fecha_creacion: -1 }).limit(5).forEach(p => printjson(p));

// ============================================================================
// 2. RANGO DE FECHAS (septiembre 2026, en UTC)
// ============================================================================
const desde = new Date("2026-09-01T00:00:00Z");
const hasta = new Date("2026-10-01T00:00:00Z");
const totalRango = db.pedidos.countDocuments({ fecha_creacion: { $gte: desde, $lt: hasta } });
print(`\n[2] Pedidos creados en septiembre 2026 (total: ${totalRango}, mostrando 5):`);

db.pedidos.find(
  { fecha_creacion: { $gte: desde, $lt: hasta } },
  { _id: 0, numero_orden: 1, cliente_id: 1, total: 1, estado: 1, fecha_creacion: 1 }
).sort({ fecha_creacion: 1 }).limit(5).forEach(p => printjson(p));

// ============================================================================
// 3. AGREGACION SIMPLE: FACTURACION POR DISTRITO
// ============================================================================
print("\n[3] Facturacion por distrito (excluye cancelados):");
db.pedidos.aggregate([
  { $match: { estado: { $ne: "CANCELADO" } } },
  {
    $group: {
      _id: "$ubicacion.distrito",
      pedidos: { $sum: 1 },
      facturado: { $sum: "$total" },
      ticket_promedio: { $avg: "$total" }
    }
  },
  { $sort: { facturado: -1 } }
]).forEach(r => print(
  `  ${r._id.padEnd(12)} pedidos=${String(r.pedidos).padStart(3)}  ` +
  `facturado=S/ ${r.facturado.toFixed(2).padStart(10)}  ticket=S/ ${r.ticket_promedio.toFixed(2)}`
));

// ============================================================================
// 4. ACTUALIZACION: PENDIENTE -> CONFIRMADO
// ============================================================================
print("\n[4] Actualizando un pedido PENDIENTE a CONFIRMADO:");
const resUpdate = db.pedidos.findOneAndUpdate(
  { estado: "PENDIENTE" },
  { $set: { estado: "CONFIRMADO", fecha_actualizacion: new Date() } },
  { sort: { fecha_creacion: 1 }, returnDocument: "after" }
);
const pedidoActualizado = resUpdate && resUpdate.value ? resUpdate.value : resUpdate;
if (pedidoActualizado) {
  print(`  Pedido ${pedidoActualizado.numero_orden} -> estado=${pedidoActualizado.estado}`);
} else {
  print("  No habia pedidos PENDIENTE para actualizar.");
}

// ============================================================================
// 5. ELIMINACION SEGURA (documento temporal, no afecta el dataset)
// ============================================================================
print("\n[5] Eliminacion segura de un pedido temporal:");
const base = db.pedidos.findOne({ estado: "CANCELADO" });
if (base) {
  delete base._id;
  base.numero_orden = "ORD-TEST-DELETE";
  base.estado = "CANCELADO";
  db.pedidos.replaceOne({ numero_orden: "ORD-TEST-DELETE" }, base, { upsert: true });

  const resDelete = db.pedidos.deleteOne({ numero_orden: "ORD-TEST-DELETE" });
  print(`  Documentos eliminados: ${resDelete.deletedCount}`);
} else {
  print("  No se encontro un pedido base CANCELADO para la prueba.");
}

// ============================================================================
// RESUMEN FINAL
// ============================================================================
print("\n--- Totales por coleccion ---");
["clientes", "comercios", "productos", "pedidos"].forEach(c =>
  print(`  ${c}: ${db.getCollection(c).countDocuments()}`)
);
print("=".repeat(75) + "\n");
