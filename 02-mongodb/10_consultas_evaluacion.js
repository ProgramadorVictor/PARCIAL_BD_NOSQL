/**
 * ============================================================================
 * MEGASHOP - MONGODB 7.0 SCRIPT 10: CONSULTAS DE EVALUACION (COMPLETO)
 * Bases de Datos no Relacionales | Zegel (Ciclo 2026-II)
 * ============================================================================
 * Cubre todos los requisitos de la rubrica y Sesiones 05-07:
 *   1. Busqueda de pedidos por cliente
 *   2. Busqueda de pedidos por rango de fechas
 *   3. Filtro avanzado en arrays con $elemMatch
 *   4. Agregacion simple (facturacion por distrito)
 *   5. Pipelines multietapa ($unwind + $lookup con comercios y repartidores)
 *   6. Actualizaciones atomicas ($set, $addToSet, $inc)
 *   7. Eliminacion segura de un pedido de prueba
 *   8. Auditoria de rendimiento ESR con .explain("executionStats")
 *
 * Requiere haber ejecutado 01_init_schema_validation.js,
 * 02_seed_catalogo_pedidos.js y 09_seed_200_registros.js.
 * ============================================================================
 */

db = db.getSiblingDB("megashop_db");

print("\n" + "=".repeat(75));
print("MEGASHOP - CONSULTAS DE EVALUACION Y AUDITORIA ESR");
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
// 3. FILTRO AVANZADO EN ARRAYS CON $elemMatch
// ============================================================================
const filtroElemMatch = {
  items: {
    $elemMatch: {
      precio_unitario: { $gte: 30 },
      cantidad: { $gte: 2 }
    }
  }
};
const totalElemMatch = db.pedidos.countDocuments(filtroElemMatch);
print(`\n[3] Pedidos con al menos 1 item de precio >= S/ 30 y cantidad >= 2 ($elemMatch, total: ${totalElemMatch}, mostrando 5):`);

db.pedidos.find(
  filtroElemMatch,
  { _id: 0, numero_orden: 1, cliente_id: 1, estado: 1, total: 1, items: 1 }
).sort({ total: -1 }).limit(5).forEach(p => printjson(p));

// ============================================================================
// 4. AGREGACION SIMPLE: FACTURACION POR DISTRITO
// ============================================================================
print("\n[4] Facturacion por distrito (excluye cancelados):");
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
// 5. PIPELINES MULTIETAPA ($unwind + $lookup)
// ============================================================================
print("\n[5a] Top 5 productos por ingresos con cruce de comercio ($unwind + $lookup):");
db.pedidos.aggregate([
  { $match: { estado: "ENTREGADO" } },
  { $unwind: "$items" },
  {
    $lookup: {
      from: "comercios",
      localField: "comercio_id",
      foreignField: "_id",
      as: "comercio_info"
    }
  },
  { $unwind: "$comercio_info" },
  {
    $group: {
      _id: "$items.nombre",
      comercio: { $first: "$comercio_info.nombre" },
      unidades_vendidas: { $sum: "$items.cantidad" },
      ingresos_totales: { $sum: "$items.subtotal" }
    }
  },
  { $sort: { ingresos_totales: -1 } },
  { $limit: 5 }
]).forEach(r => print(
  `  ${r._id.padEnd(40)} | ${r.comercio.padEnd(24)} | uds=${String(r.unidades_vendidas).padStart(3)} | S/ ${r.ingresos_totales.toFixed(2)}`
));

print("\n[5b] Top 5 repartidores por entregas completadas ($lookup con coleccion repartidores):");
db.pedidos.aggregate([
  { $match: { estado: "ENTREGADO", repartidor_id: { $exists: true } } },
  {
    $lookup: {
      from: "repartidores",
      localField: "repartidor_id",
      foreignField: "repartidor_id",
      as: "repartidor_info"
    }
  },
  { $unwind: "$repartidor_info" },
  {
    $group: {
      _id: "$repartidor_id",
      nombre: { $first: "$repartidor_info.nombre" },
      vehiculo: { $first: "$repartidor_info.vehiculo" },
      entregas: { $sum: 1 },
      monto_entregado: { $sum: "$total" }
    }
  },
  { $sort: { entregas: -1, monto_entregado: -1 } },
  { $limit: 5 }
]).forEach(r => print(
  `  ${r._id} | ${r.nombre.padEnd(18)} | ${r.vehiculo.padEnd(9)} | entregas=${String(r.entregas).padStart(2)} | S/ ${r.monto_entregado.toFixed(2)}`
));

// ============================================================================
// 6. ACTUALIZACIONES ATOMICAS ($set, $addToSet, $inc)
// ============================================================================
print("\n[6] Actualizaciones atomicas:");
const resUpdate = db.pedidos.findOneAndUpdate(
  { estado: "PENDIENTE" },
  { $set: { estado: "CONFIRMADO", fecha_actualizacion: new Date() } },
  { sort: { fecha_creacion: 1 }, returnDocument: "after" }
);
const pedidoActualizado = resUpdate && resUpdate.value ? resUpdate.value : resUpdate;
if (pedidoActualizado) {
  print(`  a) Pedido ${pedidoActualizado.numero_orden} ($set) -> estado=${pedidoActualizado.estado}`);
} else {
  print("  a) No habia pedidos PENDIENTE para actualizar.");
}

const resTag = db.productos.updateOne(
  { sku: "BM-001" },
  { $addToSet: { tags: "destacado" } }
);
print(`  b) Producto BM-001 ($addToSet tag 'destacado') -> matched=${resTag.matchedCount}, modified=${resTag.modifiedCount}`);

const resDec = db.productos.updateOne({ sku: "BM-001", stock: { $gte: 1 } }, { $inc: { stock: -1 } });
const resInc = db.productos.updateOne({ sku: "BM-001" }, { $inc: { stock: 1 } });
print(`  c) Prueba atomica $inc en stock de BM-001 (reserva -1 y reverso +1) -> modified=${resDec.modifiedCount}/${resInc.modifiedCount}`);

// ============================================================================
// 7. ELIMINACION SEGURA (documento temporal, no afecta el dataset)
// ============================================================================
print("\n[7] Eliminacion segura de un pedido temporal:");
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
// 8. AUDITORIA DE RENDIMIENTO CON .explain("executionStats") SOBRE INDICE ESR
// ============================================================================
print("\n[8] Auditoria ESR con .explain('executionStats') en pedidos:");
print("    Consulta: { estado: 'ENTREGADO', total: { $gte: 50 } }.sort({ fecha_creacion: -1 }).limit(10)");

const exp = db.pedidos.find(
  { estado: "ENTREGADO", total: { $gte: 50 } },
  { _id: 0, numero_orden: 1, estado: 1, total: 1, fecha_creacion: 1 }
).sort({ fecha_creacion: -1 }).limit(10).explain("executionStats");

function inspectStages(stageNode, acc = { stages: [], indexName: null, hasInMemorySort: false }) {
  if (!stageNode) return acc;
  acc.stages.push(stageNode.stage);
  if (stageNode.stage === "SORT") acc.hasInMemorySort = true;
  if (stageNode.stage === "IXSCAN" && stageNode.indexName) acc.indexName = stageNode.indexName;
  if (stageNode.inputStage) inspectStages(stageNode.inputStage, acc);
  if (Array.isArray(stageNode.inputStages)) {
    stageNode.inputStages.forEach(s => inspectStages(s, acc));
  }
  return acc;
}

const stats = exp.executionStats;
const trace = inspectStages(stats.executionStages);
print(`  Plan de ejecucion     : ${trace.stages.join(" <- ")}`);
print(`  Indice usado          : ${trace.indexName || "NINGUNO (COLLSCAN)"}`);
print(`  Claves examinadas     : ${stats.totalKeysExamined}`);
print(`  Documentos examinados : ${stats.totalDocsExamined}`);
print(`  Documentos devueltos  : ${stats.nReturned}`);
print(`  Tiempo de ejecucion   : ${stats.executionTimeMillis} ms`);
print(`  SORT en memoria RAM?  : ${trace.hasInMemorySort ? "SI (revisar indice)" : "NO (ordenado directo en B-Tree ESR)"}`);

// ============================================================================
// RESUMEN FINAL (5 COLECCIONES)
// ============================================================================
print("\n--- Totales por coleccion (5 colecciones) ---");
["clientes", "comercios", "productos", "repartidores", "pedidos"].forEach(c =>
  print(`  ${c.padEnd(14)}: ${db.getCollection(c).countDocuments()}`)
);
print("=".repeat(75) + "\n");
