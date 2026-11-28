/**
 * ============================================================================
 * MEGASHOP - MONGODB 7.0 SCRIPT 09: DATASET DE PRUEBA (>= 200 REGISTROS)
 * Bases de Datos no Relacionales | Zegel (Ciclo 2026-II)
 * ============================================================================
 * Genera un dataset reproducible y distribuido para la evaluacion:
 *   - clientes  : 30 documentos
 *   - comercios:  8 documentos (4 existentes + 4 nuevos)
 *   - productos : 25 documentos (9 existentes + 16 nuevos)
 *   - pedidos   : 200 documentos (6 existentes + 200 nuevos)
 * Total: 263+ documentos, superando el minimo de 200.
 *
 * Es idempotente: usa upserts por clave natural, se puede ejecutar varias veces.
 * Ejecutar:
 *   docker exec -i mongo-megashop mongosh -u admin -p zegel2026 \
 *     --authenticationDatabase admin --quiet < 02-mongodb/09_seed_200_registros.js
 * ============================================================================
 */

db = db.getSiblingDB("megashop_db");

print("\n" + "=".repeat(75));
print("MEGASHOP - GENERANDO DATASET DE PRUEBA (>= 200 REGISTROS)");
print("=".repeat(75));

// ----------------------------------------------------------------------------
// 0. Generador pseudoaleatorio determinista (misma data en cada ejecucion)
// ----------------------------------------------------------------------------
let seed = 2026;
function rnd() {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
}
function pick(arr) {
  return arr[Math.floor(rnd() * arr.length)];
}
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function money(n) {
  return Math.round(n * 100) / 100;
}

// ----------------------------------------------------------------------------
// 1. COLECCION CLIENTES (con validador si no existe)
// ----------------------------------------------------------------------------
if (!db.getCollectionNames().includes("clientes")) {
  db.createCollection("clientes", {
    validator: {
      $jsonSchema: {
        bsonType: "object",
        required: ["cliente_id", "nombre", "email", "distrito", "fecha_registro"],
        properties: {
          cliente_id: { bsonType: "string", description: "Identificador legible CLI-XXXXX" },
          nombre: { bsonType: "string" },
          email: { bsonType: "string", pattern: "^[^@]+@[^@]+\\.[^@]+$" },
          telefono: { bsonType: "string" },
          distrito: { bsonType: "string" },
          segmento: { enum: ["NUEVO", "FRECUENTE", "VIP"] },
          fecha_registro: { bsonType: "date" },
          activo: { bsonType: "bool" }
        }
      }
    }
  });
  print("Coleccion 'clientes' creada con validador $jsonSchema.");
}
db.clientes.createIndex({ cliente_id: 1 }, { unique: true });
db.clientes.createIndex({ distrito: 1, segmento: 1 });

const distritos = ["Miraflores", "San Isidro", "Surco", "La Molina", "San Borja", "Barranco", "Jesus Maria", "Lince"];
const nombres = ["Carlos", "Maria", "Luis", "Ana", "Jorge", "Lucia", "Pedro", "Rosa", "Miguel", "Elena",
  "Diego", "Sofia", "Javier", "Valeria", "Andres", "Camila", "Ricardo", "Daniela", "Fernando", "Paola",
  "Alonso", "Gabriela", "Hugo", "Renata", "Marco", "Ariana", "Bruno", "Ximena", "Oscar", "Natalia"];
const apellidos = ["Sanchez", "Quispe", "Rodriguez", "Torres", "Gomez", "Flores", "Vargas", "Rojas", "Castillo", "Mendoza"];

const clientes = [];
for (let i = 0; i < 30; i++) {
  const nombre = nombres[i];
  const apellido = apellidos[i % apellidos.length];
  clientes.push({
    cliente_id: "CLI-" + String(10001 + i),
    nombre: `${nombre} ${apellido}`,
    email: `${nombre.toLowerCase()}.${apellido.toLowerCase()}${i}@megashop.pe`,
    telefono: "9" + String(10000000 + i * 137).slice(0, 8),
    distrito: distritos[i % distritos.length],
    segmento: i % 7 === 0 ? "VIP" : (i % 3 === 0 ? "FRECUENTE" : "NUEVO"),
    fecha_registro: new Date(Date.UTC(2026, 0, 1 + i * 5)),
    activo: true
  });
}
db.clientes.bulkWrite(
  clientes.map(c => ({ replaceOne: { filter: { cliente_id: c.cliente_id }, replacement: c, upsert: true } })),
  { ordered: false }
);
print(`OK clientes: ${db.clientes.countDocuments()} documentos.`);

// ----------------------------------------------------------------------------
// 2. COMERCIOS (los 4 existentes + 4 nuevos)
// ----------------------------------------------------------------------------
const comerciosNuevos = [
  { nombre: "Minimarket Los Andes", categoria: "Supermercado", ruc: "20999000001", direccion: { distrito: "Surco", ciudad: "Lima", coordenadas: [-12.1500, -76.9900] }, activo: true },
  { nombre: "Farmacia Vida Sana", categoria: "Farmacia", ruc: "20999000002", direccion: { distrito: "La Molina", ciudad: "Lima", coordenadas: [-12.0800, -76.9400] }, activo: true },
  { nombre: "TechStore Peru", categoria: "Tecnologia", ruc: "20999000003", direccion: { distrito: "San Borja", ciudad: "Lima", coordenadas: [-12.1050, -77.0005] }, activo: true },
  { nombre: "Cevicheria Puerto Azul", categoria: "Restaurante", ruc: "20999000004", direccion: { distrito: "Barranco", ciudad: "Lima", coordenadas: [-12.1500, -77.0200] }, activo: true }
];
db.comercios.bulkWrite(
  comerciosNuevos.map(c => ({ replaceOne: { filter: { ruc: c.ruc }, replacement: c, upsert: true } })),
  { ordered: false }
);
const comercios = db.comercios.find({ activo: true }).sort({ nombre: 1 }).toArray();
print(`OK comercios: ${comercios.length} documentos.`);

// ----------------------------------------------------------------------------
// 3. PRODUCTOS (4 por cada comercio nuevo, precios realistas)
// ----------------------------------------------------------------------------
const catalogoNuevo = {
  "Minimarket Los Andes": [
    { sku: "MA-001", nombre: "Arroz Extra 5kg", precio: 24.90, stock: 120, tags: ["abarrotes"] },
    { sku: "MA-002", nombre: "Pollo Entero Congelado 1.8kg", precio: 32.50, stock: 60, tags: ["carnes"] },
    { sku: "MA-003", nombre: "Detergente 3kg", precio: 21.90, stock: 90, tags: ["limpieza"] },
    { sku: "MA-004", nombre: "Huevos Rosados x30", precio: 16.80, stock: 150, tags: ["lacteos", "desayuno"] }
  ],
  "Farmacia Vida Sana": [
    { sku: "FV-001", nombre: "Ibuprofeno 400mg (Caja 100 tab)", precio: 18.50, stock: 200, tags: ["medicamentos"] },
    { sku: "FV-002", nombre: "Alcohol en Gel 500ml", precio: 9.90, stock: 180, tags: ["cuidado-personal"] },
    { sku: "FV-003", nombre: "Termometro Digital", precio: 25.00, stock: 40, tags: ["dispositivos"] },
    { sku: "FV-004", nombre: "Vitamina C 1000mg x60", precio: 34.90, stock: 75, tags: ["nutricion"] }
  ],
  "TechStore Peru": [
    { sku: "TS-001", nombre: "Audifonos Bluetooth TWS", precio: 89.90, stock: 35, tags: ["audio", "bluetooth"] },
    { sku: "TS-002", nombre: "Teclado Mecanico RGB", precio: 149.00, stock: 20, tags: ["perifericos"] },
    { sku: "TS-003", nombre: "Mouse Inalambrico 2.4GHz", precio: 49.90, stock: 55, tags: ["perifericos"] },
    { sku: "TS-004", nombre: "Cargador USB-C 65W", precio: 79.00, stock: 45, tags: ["accesorios"] }
  ],
  "Cevicheria Puerto Azul": [
    { sku: "CP-001", nombre: "Ceviche Mixto Personal", precio: 32.00, stock: 30, tags: ["mariscos", "menu"] },
    { sku: "CP-002", nombre: "Arroz con Mariscos", precio: 36.00, stock: 25, tags: ["mariscos"] },
    { sku: "CP-003", nombre: "Chicha Morada 1L", precio: 10.00, stock: 50, tags: ["bebidas"] },
    { sku: "CP-004", nombre: "Leche de Tigre", precio: 15.00, stock: 20, tags: ["entradas"] }
  ]
};
const productosNuevos = [];
for (const [nombreComercio, lista] of Object.entries(catalogoNuevo)) {
  const comercio = comercios.find(c => c.nombre === nombreComercio);
  if (!comercio) continue;
  for (const p of lista) {
    productosNuevos.push({
      comercio_id: comercio._id,
      sku: p.sku,
      nombre: p.nombre,
      precio: p.precio,
      stock: NumberInt(p.stock),
      especificaciones: { origen: "dataset-evaluacion" },
      tags: p.tags
    });
  }
}
db.productos.bulkWrite(
  productosNuevos.map(p => ({ replaceOne: { filter: { sku: p.sku }, replacement: p, upsert: true } })),
  { ordered: false }
);
print(`OK productos: ${db.productos.countDocuments()} documentos.`);

// ----------------------------------------------------------------------------
// 4. PEDIDOS: 200 ordenes distribuidas en estados, distritos y fechas
// ----------------------------------------------------------------------------
const estadosPool =
  Array(80).fill("ENTREGADO")
    .concat(Array(25).fill("PENDIENTE"))
    .concat(Array(25).fill("CONFIRMADO"))
    .concat(Array(25).fill("EN_PREPARACION"))
    .concat(Array(25).fill("EN_CAMINO"))
    .concat(Array(20).fill("CANCELADO")); // 200 en total

const metodosPago = ["TARJETA", "YAPE_PLIN", "EFECTIVO"];
const productosPorComercio = {};
for (const p of db.productos.find({}).toArray()) {
  const key = p.comercio_id.toString();
  (productosPorComercio[key] = productosPorComercio[key] || []).push(p);
}

const pedidos = [];
for (let i = 0; i < 200; i++) {
  const cliente = clientes[Math.floor(rnd() * clientes.length)];
  const comercio = pick(comercios);
  const disponibles = productosPorComercio[comercio._id.toString()] || [];
  if (disponibles.length === 0) continue;

  const nItems = 1 + Math.floor(rnd() * Math.min(3, disponibles.length));
  const seleccion = shuffle(disponibles).slice(0, nItems);
  let total = 0;
  const items = seleccion.map(p => {
    const cantidad = 1 + Math.floor(rnd() * 3);
    const subtotal = money(p.precio * cantidad);
    total += subtotal;
    return {
      producto_id: p._id,
      nombre: p.nombre,
      cantidad: NumberInt(cantidad),
      precio_unitario: p.precio,
      subtotal: subtotal
    };
  });
  total = money(total);

  const estado = estadosPool[i];
  const fecha = new Date(Date.UTC(2026, 7, 1) + i * 12 * 60 * 60 * 1000); // cada 12h desde 2026-08-01
  const pedido = {
    numero_orden: "ORD-2026-" + String(1001 + i),
    cliente_id: cliente.cliente_id,
    comercio_id: comercio._id,
    ubicacion: {
      distrito: cliente.distrito,
      ciudad: "Lima",
      direccion: `Av. Principal ${100 + i * 7}`
    },
    items: items,
    total: total,
    estado: estado,
    metodo_pago: pick(metodosPago),
    fecha_creacion: fecha
  };
  if (estado === "ENTREGADO") {
    pedido.fecha_entrega = new Date(fecha.getTime() + (30 + Math.floor(rnd() * 31)) * 60 * 1000);
    pedido.calificacion_cliente = rnd() > 0.25 ? 5 : 4;
  }
  pedidos.push(pedido);
}

db.pedidos.bulkWrite(
  pedidos.map(p => ({ replaceOne: { filter: { numero_orden: p.numero_orden }, replacement: p, upsert: true } })),
  { ordered: false }
);
print(`OK pedidos: ${db.pedidos.countDocuments()} documentos (200 nuevos + 6 originales).`);

// ----------------------------------------------------------------------------
// 5. RESUMEN Y VERIFICACION DEL MINIMO DE 200 REGISTROS
// ----------------------------------------------------------------------------
const totalDocs =
  db.clientes.countDocuments() +
  db.comercios.countDocuments() +
  db.productos.countDocuments() +
  db.pedidos.countDocuments();

print("\n--- Distribucion de pedidos por estado ---");
db.pedidos.aggregate([
  { $group: { _id: "$estado", cantidad: { $sum: 1 } } },
  { $sort: { cantidad: -1 } }
]).forEach(r => print(`  ${r._id}: ${r.cantidad}`));

print("\n--- Distribucion de pedidos por distrito ---");
db.pedidos.aggregate([
  { $group: { _id: "$ubicacion.distrito", cantidad: { $sum: 1 } } },
  { $sort: { cantidad: -1 } }
]).forEach(r => print(`  ${r._id}: ${r.cantidad}`));

const rango = db.pedidos.aggregate([
  { $group: { _id: null, min: { $min: "$fecha_creacion" }, max: { $max: "$fecha_creacion" } } }
]).next();
print(`\nRango de fechas: ${rango.min.toISOString()} -> ${rango.max.toISOString()}`);
print(`TOTAL DE DOCUMENTOS EN megashop_db: ${totalDocs}`);
print(totalDocs >= 200 ? "OK: se cumple el minimo de 200 registros." : "ERROR: no se alcanzo el minimo.");
print("=".repeat(75) + "\n");
