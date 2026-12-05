/**
 * ============================================================================
 * MEGASHOP GAMING (GRUPO 06) - MONGODB 7.0 SCRIPT 03: CONSULTAS POR CASO DE USO
 * Bases de Datos no Relacionales | Zegel (Ciclo 2026-II)
 * ============================================================================
 * 8 casos de uso de negocio + auditoria ESR con .explain("executionStats"):
 *   1. Historial de pedidos de un cliente gamer (CLI-G007)
 *   2. Pedidos ENTREGADOS en septiembre 2026 pagados con YAPE_PLIN / TARJETA_CREDITO
 *   3. Alerta de inventario: stock critico (< 15) en GPU_HARDWARE y MONITORES
 *   4. Filtro avanzado en arrays ($elemMatch): componentes >= S/ 1000 y qty >= 2
 *   5. Agregacion comercial: facturacion y ticket promedio por distrito
 *   6. Pipelines multietapa ($unwind + $lookup con tiendas y repartidores)
 *   7. Operaciones atomicas ($set, $addToSet, $inc) y eliminacion segura
 *   8. Auditoria de rendimiento ESR con .explain("executionStats")
 * ============================================================================
 */

db = db.getSiblingDB("megashop_gaming_db");

print("\n" + "=".repeat(75));
print("MEGASHOP GAMING - CONSULTAS POR CASO DE USO Y AUDITORIA ESR");
print("=".repeat(75));

// ============================================================================
// [1] CASO DE USO 1: HISTORIAL DE PEDIDOS DEL CLIENTE (CLI-G007)
// ============================================================================
const clienteObj = "CLI-G007";
const totalCli = db.pedidos.countDocuments({ cliente_id: clienteObj });
print(`\n[1] Historial de pedidos de ${clienteObj} (total: ${totalCli}, top 5 recientes):`);
db.pedidos.find(
  { cliente_id: clienteObj },
  { _id: 0, numero_orden: 1, estado: 1, metodo_pago: 1, total: 1, fecha_creacion: 1 }
).sort({ fecha_creacion: -1 }).limit(5).forEach(p => print(
  `  ${p.numero_orden} | ${p.estado.padEnd(14)} | ${p.metodo_pago.padEnd(18)} | S/ ${p.total.toFixed(2).padStart(8)} | ${p.fecha_creacion.toISOString().slice(0, 10)}`
));

// ============================================================================
// [2] CASO DE USO 2: PEDIDOS ENTREGADOS EN SEPTIEMBRE 2026 (YAPE_PLIN / TARJETA)
// ============================================================================
const desde = new Date("2026-09-01T00:00:00Z");
const hasta = new Date("2026-10-01T00:00:00Z");
const filtroSep = {
  estado: "ENTREGADO",
  metodo_pago: { $in: ["YAPE_PLIN", "TARJETA_CREDITO"] },
  fecha_creacion: { $gte: desde, $lt: hasta }
};
const totalSep = db.pedidos.countDocuments(filtroSep);
print(`\n[2] Pedidos ENTREGADOS en sep-2026 con YAPE_PLIN o TARJETA_CREDITO (total: ${totalSep}, mostrando 5):`);
db.pedidos.find(
  filtroSep,
  { _id: 0, numero_orden: 1, cliente_id: 1, metodo_pago: 1, total: 1, fecha_creacion: 1 }
).sort({ fecha_creacion: 1 }).limit(5).forEach(p => print(
  `  ${p.numero_orden} | ${p.cliente_id} | ${p.metodo_pago.padEnd(15)} | S/ ${p.total.toFixed(2).padStart(8)} | ${p.fecha_creacion.toISOString().slice(0, 10)}`
));

// ============================================================================
// [3] CASO DE USO 3: ALERTA DE INVENTARIO (STOCK < 15 EN GPU Y MONITORES)
// ============================================================================
print("\n[3] Alerta de stock critico (< 15 unidades en GPU_HARDWARE y MONITORES):");
db.productos.find(
  { categoria: { $in: ["GPU_HARDWARE", "MONITORES"] }, stock: { $lt: 15 } },
  { _id: 0, sku: 1, nombre: 1, categoria: 1, stock: 1, precio: 1 }
).sort({ stock: 1 }).forEach(pr => print(
  `  ${pr.sku.padEnd(11)} | ${pr.categoria.padEnd(12)} | stock=${String(pr.stock).padStart(2)} | S/ ${pr.precio.toFixed(2).padStart(7)} | ${pr.nombre}`
));

// ============================================================================
// [4] CASO DE USO 4: FILTRO EN ARRAYS CON $elemMatch (COMPONENTE >= 1000 Y QTY >= 2)
// ============================================================================
const filtroElemMatch = {
  items: {
    $elemMatch: {
      precio_unitario: { $gte: 1000 },
      cantidad: { $gte: 2 }
    }
  }
};
const totalElem = db.pedidos.countDocuments(filtroElemMatch);
print(`\n[4] Pedidos con >= 1 item de precio >= S/ 1,000 y cantidad >= 2 ($elemMatch, total: ${totalElem}, top 5):`);
db.pedidos.find(
  filtroElemMatch,
  { _id: 0, numero_orden: 1, cliente_id: 1, estado: 1, total: 1, items: 1 }
).sort({ total: -1 }).limit(5).forEach(p => {
  const dest = p.items.find(i => i.precio_unitario >= 1000 && i.cantidad >= 2);
  print(`  ${p.numero_orden} | ${p.cliente_id} | total=S/ ${p.total.toFixed(2).padStart(8)} | ${dest.sku} x${dest.cantidad} (S/ ${dest.precio_unitario.toFixed(2)})`);
});

// ============================================================================
// [5] CASO DE USO 5: FACTURACION Y TICKET PROMEDIO POR DISTRITO
// ============================================================================
print("\n[5] Facturacion por distrito (excluye pedidos CANCELADO):");
db.pedidos.aggregate([
  { $match: { estado: { $ne: "CANCELADO" } } },
  {
    $group: {
      _id: "$direccion_entrega.distrito",
      pedidos: { $sum: 1 },
      facturado: { $sum: "$total" },
      ticket_promedio: { $avg: "$total" }
    }
  },
  { $sort: { facturado: -1 } }
]).forEach(r => print(
  `  ${r._id.padEnd(12)} | pedidos=${String(r.pedidos).padStart(2)} | facturado=S/ ${r.facturado.toFixed(2).padStart(9)} | ticket=S/ ${r.ticket_promedio.toFixed(2)}`
));

// ============================================================================
// [6] CASO DE USO 6: PIPELINES MULTIETAPA ($unwind + $lookup)
// ============================================================================
print("\n[6a] Top 5 productos gaming por ingresos cruzando con tiendas ($unwind + $lookup):");
db.pedidos.aggregate([
  { $match: { estado: "ENTREGADO" } },
  { $unwind: "$items" },
  {
    $lookup: {
      from: "tiendas",
      localField: "tienda_id",
      foreignField: "_id",
      as: "tienda_info"
    }
  },
  { $unwind: "$tienda_info" },
  {
    $group: {
      _id: "$items.nombre",
      tienda: { $first: "$tienda_info.nombre" },
      unidades: { $sum: "$items.cantidad" },
      ingresos: { $sum: "$items.subtotal" }
    }
  },
  { $sort: { ingresos: -1 } },
  { $limit: 5 }
]).forEach(r => print(
  `  ${r._id.slice(0, 34).padEnd(34)} | ${r.tienda.replace("MegaShop Gaming ", "").padEnd(16)} | uds=${String(r.unidades).padStart(2)} | S/ ${r.ingresos.toFixed(2)}`
));

print("\n[6b] Top 5 repartidores certificados por entregas completadas ($lookup con repartidores):");
db.pedidos.aggregate([
  { $match: { estado: "ENTREGADO", repartidor_id: { $exists: true } } },
  {
    $lookup: {
      from: "repartidores",
      localField: "repartidor_id",
      foreignField: "repartidor_id",
      as: "rep_info"
    }
  },
  { $unwind: "$rep_info" },
  {
    $group: {
      _id: "$repartidor_id",
      nombre: { $first: "$rep_info.nombre" },
      vehiculo: { $first: "$rep_info.vehiculo" },
      entregas: { $sum: 1 },
      monto_entregado: { $sum: "$total" }
    }
  },
  { $sort: { entregas: -1, monto_entregado: -1 } },
  { $limit: 5 }
]).forEach(r => print(
  `  ${r._id} | ${r.nombre.padEnd(15)} | ${r.vehiculo.padEnd(14)} | entregas=${String(r.entregas).padStart(2)} | S/ ${r.monto_entregado.toFixed(2)}`
));

// ============================================================================
// [7] CASO DE USO 7: ACTUALIZACIONES ATOMICAS Y ELIMINACION SEGURA
// ============================================================================
print("\n[7] Operaciones atomicas ($set, $addToSet, $inc) y eliminacion segura:");
const resSet = db.pedidos.findOneAndUpdate(
  { estado: "PENDIENTE" },
  { $set: { estado: "CONFIRMADO", fecha_actualizacion: new Date() } },
  { sort: { fecha_creacion: 1 }, returnDocument: "after" }
);
const pedidoAct = resSet && resSet.value ? resSet.value : resSet;
print(`  a) $set pedido PENDIENTE -> ${pedidoAct.numero_orden} estado=${pedidoAct.estado}`);

const resTag = db.productos.updateOne({ sku: "SKU-GPU-001" }, { $addToSet: { tags: "cyber-gaming" } });
print(`  b) $addToSet tag 'cyber-gaming' en SKU-GPU-001 -> matched=${resTag.matchedCount}, modified=${resTag.modifiedCount}`);

const resDec = db.productos.updateOne({ sku: "SKU-GPU-001", stock: { $gte: 1 } }, { $inc: { stock: -1 } });
const resInc = db.productos.updateOne({ sku: "SKU-GPU-001" }, { $inc: { stock: 1 } });
print(`  c) $inc reserva (-1) y reverso (+1) en SKU-GPU-001 -> modified=${resDec.modifiedCount}/${resInc.modifiedCount}`);

const baseDoc = db.pedidos.findOne({ estado: "CANCELADO" });
delete baseDoc._id;
baseDoc.numero_orden = "ORD-G2026-TEST-DEL";
db.pedidos.replaceOne({ numero_orden: "ORD-G2026-TEST-DEL" }, baseDoc, { upsert: true });
const resDel = db.pedidos.deleteOne({ numero_orden: "ORD-G2026-TEST-DEL" });
print(`  d) Eliminacion segura (ORD-G2026-TEST-DEL) -> deletedCount=${resDel.deletedCount}`);

// ============================================================================
// [8] AUDITORIA ESR CON .explain("executionStats")
// ============================================================================
print("\n[8] Auditoria de rendimiento ESR (.explain('executionStats')):");
print("    Query: { estado: 'ENTREGADO', total: { $gte: 1500 } }.sort({ fecha_creacion: -1 }).limit(10)");

const exp = db.pedidos.find(
  { estado: "ENTREGADO", total: { $gte: 1500 } },
  { _id: 0, numero_orden: 1, estado: 1, total: 1, fecha_creacion: 1 }
).sort({ fecha_creacion: -1 }).limit(10).explain("executionStats");

function inspectStages(node, acc = { stages: [], indexName: null, hasSort: false }) {
  if (!node) return acc;
  acc.stages.push(node.stage);
  if (node.stage === "SORT") acc.hasSort = true;
  if (node.stage === "IXSCAN" && node.indexName) acc.indexName = node.indexName;
  if (node.inputStage) inspectStages(node.inputStage, acc);
  if (Array.isArray(node.inputStages)) node.inputStages.forEach(s => inspectStages(s, acc));
  return acc;
}

const st = exp.executionStats;
const tr = inspectStages(st.executionStages);
print(`  Plan de ejecucion     : ${tr.stages.join(" <- ")}`);
print(`  Indice utilizado      : ${tr.indexName || "NINGUNO (COLLSCAN)"}`);
print(`  Claves examinadas     : ${st.totalKeysExamined}`);
print(`  Documentos examinados : ${st.totalDocsExamined}`);
print(`  Documentos devueltos  : ${st.nReturned}`);
print(`  Tiempo de ejecucion   : ${st.executionTimeMillis} ms`);
print(`  SORT en memoria RAM?  : ${tr.hasSort ? "SI" : "NO (ordenado directo en B-Tree ESR)"}`);
print("=".repeat(75) + "\n");
