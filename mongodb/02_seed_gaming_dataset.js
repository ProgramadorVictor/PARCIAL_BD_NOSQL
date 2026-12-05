/**
 * ============================================================================
 * MEGASHOP GAMING (GRUPO 06) - MONGODB 7.0 SCRIPT 02: DATASET DE PRUEBA (285 DOCS)
 * Bases de Datos no Relacionales | Zegel (Ciclo 2026-II)
 * ============================================================================
 * Genera un dataset reproducible e idempotente para el rubro Gaming & Hardware:
 *   - clientes     :  35 documentos
 *   - tiendas      :   6 documentos
 *   - productos    :  30 documentos (5 categorias polimorficas)
 *   - repartidores :  14 documentos (flota certificada para equipos fragiles)
 *   - pedidos      : 200 documentos (items embebidos + referencias)
 * Total: 285 documentos BSON en megashop_gaming_db.
 * ============================================================================
 */

db = db.getSiblingDB("megashop_gaming_db");

print("\n" + "=".repeat(75));
print("MEGASHOP GAMING - CARGANDO DATASET DE PRUEBA (285 DOCUMENTOS EN 5 COLECCIONES)");
print("=".repeat(75));

// Generador pseudoaleatorio determinista (misma data en cada ejecucion)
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
// 1. CLIENTES GAMERS (35 documentos)
// ----------------------------------------------------------------------------
const distritos = ["Miraflores", "San Isidro", "Surco", "La Molina", "San Borja", "Barranco", "Jesus Maria", "Lince"];
const nombres = [
  "Carlos", "Maria", "Luis", "Ana", "Jorge", "Lucia", "Pedro", "Rosa", "Miguel", "Elena",
  "Diego", "Sofia", "Javier", "Valeria", "Andres", "Camila", "Ricardo", "Daniela", "Fernando", "Paola",
  "Alonso", "Gabriela", "Hugo", "Renata", "Marco", "Ariana", "Bruno", "Ximena", "Oscar", "Natalia",
  "Sebastian", "Fiorella", "Mateo", "Claudia", "Rodrigo"
];
const apellidos = ["Sanchez", "Quispe", "Rodriguez", "Torres", "Gomez", "Flores", "Vargas", "Rojas", "Castillo", "Mendoza"];
const niveles = ["CASUAL", "ENTHUSIAST", "PRO_VIP"];
const plataformas = ["PC", "PLAYSTATION", "XBOX", "NINTENDO"];

const clientesDocs = [];
for (let i = 0; i < 35; i++) {
  const nom = nombres[i];
  const ape = apellidos[i % apellidos.length];
  const num = String(i + 1).padStart(3, "0");
  clientesDocs.push({
    cliente_id: `CLI-G${num}`,
    nombre: `${nom} ${ape}`,
    email: `${nom.toLowerCase()}.${ape.toLowerCase()}${i + 1}@megashopgaming.pe`,
    telefono: "9" + String(81000000 + i * 241).slice(0, 8),
    distrito: distritos[i % distritos.length],
    nivel_gamer: i % 5 === 0 ? "PRO_VIP" : (i % 2 === 0 ? "ENTHUSIAST" : "CASUAL"),
    plataforma_preferida: plataformas[i % plataformas.length],
    fecha_registro: new Date(Date.UTC(2026, 0, 1 + i * 4)),
    activo: true
  });
}

db.clientes.bulkWrite(
  clientesDocs.map(c => ({ replaceOne: { filter: { cliente_id: c.cliente_id }, replacement: c, upsert: true } })),
  { ordered: false }
);
print(`OK clientes     : ${db.clientes.countDocuments()} documentos.`);

// ----------------------------------------------------------------------------
// 2. TIENDAS ESPECIALIZADAS MEGASHOP GAMING (6 documentos)
// ----------------------------------------------------------------------------
const tiendasDocs = [
  {
    tienda_id: "TDA-001",
    nombre: "MegaShop Gaming Compuplaza",
    especialidad: "Hardware PC",
    ruc: "20601112201",
    ubicacion: { distrito: "Lince", ciudad: "Lima", direccion: "Av. Garcilaso de la Vega 1250", coordenadas: [-12.0568, -77.0372] },
    horario: "10:00 - 21:00",
    activo: true
  },
  {
    tienda_id: "TDA-002",
    nombre: "MegaShop Gaming Miraflores Arena",
    especialidad: "Perifericos",
    ruc: "20601112202",
    ubicacion: { distrito: "Miraflores", ciudad: "Lima", direccion: "Av. Jose Larco 740", coordenadas: [-12.1219, -77.0298] },
    horario: "10:00 - 22:00",
    activo: true
  },
  {
    tienda_id: "TDA-003",
    nombre: "MegaShop Gaming Jockey Zone",
    especialidad: "Consolas",
    ruc: "20601112203",
    ubicacion: { distrito: "Surco", ciudad: "Lima", direccion: "Av. Javier Prado Este 4200", coordenadas: [-12.0858, -76.9762] },
    horario: "10:00 - 22:00",
    activo: true
  },
  {
    tienda_id: "TDA-004",
    nombre: "MegaShop Gaming San Isidro Pro",
    especialidad: "Monitores",
    ruc: "20601112204",
    ubicacion: { distrito: "San Isidro", ciudad: "Lima", direccion: "Av. Conquistadores 512", coordenadas: [-12.0972, -77.0365] },
    horario: "09:30 - 21:00",
    activo: true
  },
  {
    tienda_id: "TDA-005",
    nombre: "MegaShop Gaming San Borja Hub",
    especialidad: "Ergonomia",
    ruc: "20601112205",
    ubicacion: { distrito: "San Borja", ciudad: "Lima", direccion: "Av. Aviacion 2840", coordenadas: [-12.1045, -77.0012] },
    horario: "10:00 - 21:00",
    activo: true
  },
  {
    tienda_id: "TDA-006",
    nombre: "MegaShop Gaming La Molina Tech",
    especialidad: "Hardware PC",
    ruc: "20601112206",
    ubicacion: { distrito: "La Molina", ciudad: "Lima", direccion: "Av. Raul Ferrero 1220", coordenadas: [-12.0815, -76.9410] },
    horario: "10:00 - 21:00",
    activo: true
  }
];

db.tiendas.bulkWrite(
  tiendasDocs.map(t => ({ replaceOne: { filter: { tienda_id: t.tienda_id }, replacement: t, upsert: true } })),
  { ordered: false }
);
const tiendas = db.tiendas.find({ activo: true }).sort({ tienda_id: 1 }).toArray();
const tiendaPorCodigo = {};
tiendas.forEach(t => { tiendaPorCodigo[t.tienda_id] = t._id; });
print(`OK tiendas      : ${tiendas.length} documentos.`);

// ----------------------------------------------------------------------------
// 3. PRODUCTOS GAMING POLIMORFICOS (30 documentos en 5 categorias)
// ----------------------------------------------------------------------------
const productosCatalogo = [
  // GPU_HARDWARE (TDA-001 y TDA-006)
  { tienda: "TDA-001", sku: "SKU-GPU-001", nombre: "Tarjeta de Video RTX 4070 Super 12GB", marca: "NVIDIA ASUS", categoria: "GPU_HARDWARE", precio: 2899.00, stock: 8, especificaciones: { vram_gb: 12, arquitectura: "Ada Lovelace", consumo_w: 220, dlss: "3.5" }, tags: ["gpu", "rtx", "ray-tracing", "pc-master"] },
  { tienda: "TDA-001", sku: "SKU-GPU-002", nombre: "Tarjeta de Video RX 7800 XT 16GB", marca: "AMD Sapphire", categoria: "GPU_HARDWARE", precio: 2299.00, stock: 12, especificaciones: { vram_gb: 16, arquitectura: "RDNA 3", consumo_w: 263, fsr: "3.0" }, tags: ["gpu", "radeon", "1440p"] },
  { tienda: "TDA-006", sku: "SKU-GPU-003", nombre: "Procesador Ryzen 7 7800X3D AM5", marca: "AMD", categoria: "GPU_HARDWARE", precio: 1749.00, stock: 10, especificaciones: { nucleos: 8, hilos: 16, cache_l3_mb: 96, socket: "AM5" }, tags: ["cpu", "ryzen", "3d-vcache"] },
  { tienda: "TDA-001", sku: "SKU-GPU-004", nombre: "SSD NVMe PCIe 4.0 2TB 7300MB/s", marca: "Samsung", categoria: "GPU_HARDWARE", precio: 649.00, stock: 34, especificaciones: { capacidad_gb: 2000, interfaz: "PCIe 4.0", lectura_mb_s: 7300 }, tags: ["ssd", "nvme", "almacenamiento"] },
  { tienda: "TDA-006", sku: "SKU-GPU-005", nombre: "Kit Memoria RAM DDR5 32GB 6000MHz RGB", marca: "Corsair", categoria: "GPU_HARDWARE", precio: 549.00, stock: 26, especificaciones: { capacidad_gb: 32, tipo: "DDR5", frecuencia_mhz: 6000, latencia: "CL30" }, tags: ["ram", "ddr5", "rgb"] },
  { tienda: "TDA-001", sku: "SKU-GPU-006", nombre: "Fuente Modular 850W 80+ Gold ATX 3.0", marca: "MSI", categoria: "GPU_HARDWARE", precio: 529.00, stock: 19, especificaciones: { potencia_w: 850, certificacion: "80 Plus Gold", modular: true }, tags: ["psu", "atx3", "modular"] },

  // PERIFERICOS (TDA-002)
  { tienda: "TDA-002", sku: "SKU-PER-001", nombre: "Teclado Mecanico 75% Hot-Swap RGB", marca: "Keychron", categoria: "PERIFERICOS", precio: 429.00, stock: 22, especificaciones: { tipo_switch: "Gateron Red", layout: "75%", conectividad: "USB-C / Bluetooth", rgb: true }, tags: ["teclado", "mecanico", "hot-swap"] },
  { tienda: "TDA-002", sku: "SKU-PER-002", nombre: "Mouse Inalambrico Superlight 26K DPI", marca: "Logitech G", categoria: "PERIFERICOS", precio: 489.00, stock: 18, especificaciones: { dpi_max: 26000, peso_g: 60, sensor: "HERO 2", polling_hz: 2000 }, tags: ["mouse", "esports", "wireless"] },
  { tienda: "TDA-002", sku: "SKU-PER-003", nombre: "Audifonos Gaming 7.1 Inalambricos", marca: "HyperX", categoria: "PERIFERICOS", precio: 379.00, stock: 31, especificaciones: { sonido: "DTS Headphone:X", bateria_horas: 30, microfono_desmontable: true }, tags: ["headset", "wireless", "fps"] },
  { tienda: "TDA-002", sku: "SKU-PER-004", nombre: "Mousepad Control XXL 900x400mm", marca: "Razer", categoria: "PERIFERICOS", precio: 139.00, stock: 45, especificaciones: { dimensiones_mm: "900x400x4", superficie: "Microtejido Control", base_antideslizante: true }, tags: ["mousepad", "xxl", "setup"] },
  { tienda: "TDA-002", sku: "SKU-PER-005", nombre: "Microfono Condensador USB Streaming", marca: "Elgato", categoria: "PERIFERICOS", precio: 599.00, stock: 14, especificaciones: { patron_polar: "Cardioide", muestreo: "24-bit/96kHz", filtro_antipop: true }, tags: ["streaming", "microfono", "podcast"] },
  { tienda: "TDA-002", sku: "SKU-PER-006", nombre: "Control Pro Inalambrico Hall Effect", marca: "8BitDo", categoria: "PERIFERICOS", precio: 249.00, stock: 28, especificaciones: { joysticks: "Hall Effect", base_carga: true, compatibilidad: "PC / Switch" }, tags: ["gamepad", "hall-effect", "wireless"] },

  // MONITORES (TDA-004)
  { tienda: "TDA-004", sku: "SKU-MON-001", nombre: "Monitor Gamer 27 QHD 180Hz IPS", marca: "LG UltraGear", categoria: "MONITORES", precio: 1299.00, stock: 9, especificaciones: { pulgadas: 27, resolucion: "2560x1440", tasa_refresco_hz: 180, panel: "Nano IPS", tiempo_ms: 1 }, tags: ["monitor", "1440p", "180hz"] },
  { tienda: "TDA-004", sku: "SKU-MON-002", nombre: "Monitor Esports 24.5 FHD 240Hz", marca: "ASUS TUF", categoria: "MONITORES", precio: 1099.00, stock: 11, especificaciones: { pulgadas: 24.5, resolucion: "1920x1080", tasa_refresco_hz: 240, panel: "Fast IPS", freesync: true }, tags: ["monitor", "esports", "240hz"] },
  { tienda: "TDA-004", sku: "SKU-MON-003", nombre: "Monitor Curvo Ultrawide 34 WQHD 165Hz", marca: "Samsung Odyssey", categoria: "MONITORES", precio: 1999.00, stock: 6, especificaciones: { pulgadas: 34, curvatura: "1000R", resolucion: "3440x1440", tasa_refresco_hz: 165 }, tags: ["monitor", "ultrawide", "curvo"] },
  { tienda: "TDA-004", sku: "SKU-MON-004", nombre: "Monitor OLED 27 QHD 240Hz 0.03ms", marca: "AOC AGON", categoria: "MONITORES", precio: 3199.00, stock: 5, especificaciones: { pulgadas: 27, panel: "OLED", tasa_refresco_hz: 240, tiempo_ms: 0.03, hdr: "TrueBlack 400" }, tags: ["monitor", "oled", "competitivo"] },
  { tienda: "TDA-004", sku: "SKU-MON-005", nombre: "Brazo Hidraulico Doble Monitor VESA", marca: "North Bayou", categoria: "MONITORES", precio: 189.00, stock: 40, especificaciones: { monitores_soportados: 2, vesa: "75x75 / 100x100", carga_max_kg: 18 }, tags: ["soporte", "vesa", "setup"] },
  { tienda: "TDA-004", sku: "SKU-MON-006", nombre: "Barra de Luz LED Asimetrica Monitor", marca: "BenQ", categoria: "MONITORES", precio: 389.00, stock: 24, especificaciones: { temperatura_k: "2700K-6500K", antireflejo: true, alimentacion: "USB-C" }, tags: ["iluminacion", "setup", "ergonomia"] },

  // CONSOLAS (TDA-003)
  { tienda: "TDA-003", sku: "SKU-CON-001", nombre: "Consola PlayStation 5 Slim 1TB Lector", marca: "Sony", categoria: "CONSOLAS", precio: 2599.00, stock: 13, especificaciones: { almacenamiento_gb: 1000, resolucion_max: "4K 120fps", unidad_disco: true, controles_incluidos: 1 }, tags: ["ps5", "consola", "sony"] },
  { tienda: "TDA-003", sku: "SKU-CON-002", nombre: "Consola Xbox Series X 1TB", marca: "Microsoft", categoria: "CONSOLAS", precio: 2499.00, stock: 10, especificaciones: { almacenamiento_gb: 1000, teraflops: 12, resolucion_max: "4K 120fps", quick_resume: true }, tags: ["xbox", "consola", "gamepass"] },
  { tienda: "TDA-003", sku: "SKU-CON-003", nombre: "Consola Nintendo Switch OLED 64GB", marca: "Nintendo", categoria: "CONSOLAS", precio: 1499.00, stock: 21, especificaciones: { pantalla: "OLED 7 pulgadas", almacenamiento_gb: 64, modo_portatil: true }, tags: ["nintendo", "switch", "portatil"] },
  { tienda: "TDA-003", sku: "SKU-CON-004", nombre: "Consola Portatil PC Ryzen Z1 Extreme", marca: "ASUS ROG", categoria: "CONSOLAS", precio: 2999.00, stock: 7, especificaciones: { cpu: "Ryzen Z1 Extreme", ram_gb: 16, almacenamiento_gb: 512, pantalla_hz: 120 }, tags: ["handheld", "pc-portatil", "rog"] },
  { tienda: "TDA-003", sku: "SKU-CON-005", nombre: "Mando Inalambrico DualSense Edge", marca: "Sony", categoria: "CONSOLAS", precio: 849.00, stock: 16, especificaciones: { palancas_intercambiables: true, gatillos_adaptativos: true, estuche: true }, tags: ["ps5", "mando", "pro"] },
  { tienda: "TDA-003", sku: "SKU-CON-006", nombre: "Volante Force Feedback Pedales 900g", marca: "Logitech G", categoria: "CONSOLAS", precio: 1249.00, stock: 12, especificaciones: { rotacion_grados: 900, pedales: 3, compatibilidad: "PC / PS5" }, tags: ["simracing", "volante", "simulacion"] },

  // SILLAS_SETUP (TDA-005)
  { tienda: "TDA-005", sku: "SKU-SIL-001", nombre: "Silla Gamer Ergonomica Tela Transpirable", marca: "Secretlab", categoria: "SILLAS_SETUP", precio: 1699.00, stock: 11, especificaciones: { peso_max_kg: 130, reclinacion_grados: 165, material: "Tela SoftWeave", reposabrazos: "4D" }, tags: ["silla", "ergonomica", "setup"] },
  { tienda: "TDA-005", sku: "SKU-SIL-002", nombre: "Silla Gamer Cuero PU Soporte Lumbar", marca: "Cougar", categoria: "SILLAS_SETUP", precio: 899.00, stock: 18, especificaciones: { peso_max_kg: 120, reclinacion_grados: 155, material: "Cuero PU", piston_clase: 4 }, tags: ["silla", "lumbar", "setup"] },
  { tienda: "TDA-005", sku: "SKU-SIL-003", nombre: "Escritorio Gamer Motorizado 160x75cm", marca: "Eureka Ergonomic", categoria: "SILLAS_SETUP", precio: 1399.00, stock: 9, especificaciones: { ancho_cm: 160, altura_ajustable: "72-120cm", pasacables: true }, tags: ["escritorio", "standing-desk", "setup"] },
  { tienda: "TDA-005", sku: "SKU-SIL-004", nombre: "Paneles Acusticos Hexagonales Pack x12", marca: "Elgato", categoria: "SILLAS_SETUP", precio: 329.00, stock: 27, especificaciones: { unidades: 12, material: "Espuma acustica alta densidad", montaje: "Iman / Adhesivo" }, tags: ["acustica", "streaming", "decoracion"] },
  { tienda: "TDA-005", sku: "SKU-SIL-005", nombre: "Tira LED RGBIC Sincronizable 5m", marca: "Govee", categoria: "SILLAS_SETUP", precio: 169.00, stock: 38, especificaciones: { longitud_m: 5, protocolo: "Wi-Fi / Matter", modos_musica: true }, tags: ["led", "rgb", "ambiente"] },
  { tienda: "TDA-005", sku: "SKU-SIL-006", nombre: "Estabilizador UPS Interactiva 1500VA", marca: "APC", categoria: "SILLAS_SETUP", precio: 679.00, stock: 15, especificaciones: { capacidad_va: 1500, potencia_w: 900, tomas_respaldo: 6 }, tags: ["ups", "proteccion", "pc-master"] }
];

const productosDocs = productosCatalogo.map(p => ({
  tienda_id: tiendaPorCodigo[p.tienda],
  sku: p.sku,
  nombre: p.nombre,
  marca: p.marca,
  categoria: p.categoria,
  precio: p.precio,
  stock: NumberInt(p.stock),
  especificaciones: p.especificaciones,
  tags: p.tags
}));

db.productos.bulkWrite(
  productosDocs.map(p => ({ replaceOne: { filter: { sku: p.sku }, replacement: p, upsert: true } })),
  { ordered: false }
);
const productos = db.productos.find({}).toArray();
print(`OK productos    : ${productos.length} documentos.`);

// ----------------------------------------------------------------------------
// 4. REPARTIDORES CERTIFICADOS PARA HARDWARE FRAGIL (14 documentos)
// ----------------------------------------------------------------------------
const repartidoresDocs = [
  { repartidor_id: "REP-G01", nombre: "Pedro Gomez", dni: "72451890", telefono: "987111001", vehiculo: "AUTO_ASEGURADO", distrito_base: "Miraflores", calificacion_promedio: 4.95, estado: "EN_RUTA", certificado_fragil: true, fecha_ingreso: new Date(Date.UTC(2026, 0, 10)) },
  { repartidor_id: "REP-G02", nombre: "Maria Quispe", dni: "73451891", telefono: "987111002", vehiculo: "FURGONETA", distrito_base: "San Isidro", calificacion_promedio: 4.91, estado: "DISPONIBLE", certificado_fragil: true, fecha_ingreso: new Date(Date.UTC(2026, 0, 15)) },
  { repartidor_id: "REP-G03", nombre: "Luis Rodriguez", dni: "74451892", telefono: "987111003", vehiculo: "AUTO_ASEGURADO", distrito_base: "Surco", calificacion_promedio: 4.92, estado: "EN_RUTA", certificado_fragil: true, fecha_ingreso: new Date(Date.UTC(2026, 0, 20)) },
  { repartidor_id: "REP-G04", nombre: "Ana Torres", dni: "75451893", telefono: "987111004", vehiculo: "MOTO_COFRE", distrito_base: "Barranco", calificacion_promedio: 4.78, estado: "DISPONIBLE", certificado_fragil: true, fecha_ingreso: new Date(Date.UTC(2026, 1, 1)) },
  { repartidor_id: "REP-G05", nombre: "Carlos Mendoza", dni: "76451894", telefono: "987111005", vehiculo: "FURGONETA", distrito_base: "La Molina", calificacion_promedio: 4.84, estado: "DISPONIBLE", certificado_fragil: true, fecha_ingreso: new Date(Date.UTC(2026, 1, 5)) },
  { repartidor_id: "REP-G06", nombre: "Lucia Rojas", dni: "77451895", telefono: "987111006", vehiculo: "AUTO_ASEGURADO", distrito_base: "Jesus Maria", calificacion_promedio: 4.87, estado: "EN_RUTA", certificado_fragil: true, fecha_ingreso: new Date(Date.UTC(2026, 1, 12)) },
  { repartidor_id: "REP-G07", nombre: "Diego Castillo", dni: "78451896", telefono: "987111007", vehiculo: "MOTO_COFRE", distrito_base: "Lince", calificacion_promedio: 4.80, estado: "DISPONIBLE", certificado_fragil: true, fecha_ingreso: new Date(Date.UTC(2026, 1, 20)) },
  { repartidor_id: "REP-G08", nombre: "Valeria Flores", dni: "79451897", telefono: "987111008", vehiculo: "AUTO_ASEGURADO", distrito_base: "San Borja", calificacion_promedio: 4.90, estado: "EN_RUTA", certificado_fragil: true, fecha_ingreso: new Date(Date.UTC(2026, 2, 1)) },
  { repartidor_id: "REP-G09", nombre: "Jorge Vargas", dni: "70451898", telefono: "987111009", vehiculo: "FURGONETA", distrito_base: "Miraflores", calificacion_promedio: 4.75, estado: "DISPONIBLE", certificado_fragil: true, fecha_ingreso: new Date(Date.UTC(2026, 2, 10)) },
  { repartidor_id: "REP-G10", nombre: "Elena Sanchez", dni: "71451899", telefono: "987111010", vehiculo: "MOTO_COFRE", distrito_base: "San Isidro", calificacion_promedio: 4.85, estado: "DISPONIBLE", certificado_fragil: true, fecha_ingreso: new Date(Date.UTC(2026, 2, 18)) },
  { repartidor_id: "REP-G11", nombre: "Miguel Paredes", dni: "72551801", telefono: "987111011", vehiculo: "AUTO_ASEGURADO", distrito_base: "Surco", calificacion_promedio: 4.73, estado: "EN_RUTA", certificado_fragil: true, fecha_ingreso: new Date(Date.UTC(2026, 3, 2)) },
  { repartidor_id: "REP-G12", nombre: "Sofia Chavez", dni: "73551802", telefono: "987111012", vehiculo: "FURGONETA", distrito_base: "La Molina", calificacion_promedio: 4.93, estado: "DISPONIBLE", certificado_fragil: true, fecha_ingreso: new Date(Date.UTC(2026, 3, 14)) },
  { repartidor_id: "REP-G13", nombre: "Andres Salazar", dni: "74551803", telefono: "987111013", vehiculo: "MOTO_COFRE", distrito_base: "San Borja", calificacion_promedio: 4.66, estado: "INACTIVO", certificado_fragil: false, fecha_ingreso: new Date(Date.UTC(2026, 3, 25)) },
  { repartidor_id: "REP-G14", nombre: "Camila Herrera", dni: "75551804", telefono: "987111014", vehiculo: "AUTO_ASEGURADO", distrito_base: "Barranco", calificacion_promedio: 4.88, estado: "INACTIVO", certificado_fragil: true, fecha_ingreso: new Date(Date.UTC(2026, 4, 5)) }
];

db.repartidores.bulkWrite(
  repartidoresDocs.map(r => ({ replaceOne: { filter: { repartidor_id: r.repartidor_id }, replacement: r, upsert: true } })),
  { ordered: false }
);
const repartidoresActivos = repartidoresDocs.filter(r => r.estado !== "INACTIVO");
print(`OK repartidores : ${db.repartidores.countDocuments()} documentos.`);

// ----------------------------------------------------------------------------
// 5. PEDIDOS GAMING (200 ordenes distribuidas en estados, distritos y fechas)
// ----------------------------------------------------------------------------
const estadosPool =
  Array(80).fill("ENTREGADO")
    .concat(Array(25).fill("PENDIENTE"))
    .concat(Array(25).fill("CONFIRMADO"))
    .concat(Array(25).fill("EN_PREPARACION"))
    .concat(Array(25).fill("EN_CAMINO"))
    .concat(Array(20).fill("CANCELADO")); // 200 en total

const metodosPago = ["TARJETA_CREDITO", "YAPE_PLIN", "TRANSFERENCIA", "CUOTAS_SIN_INTERES"];
const productosPorTienda = {};
for (const p of productos) {
  const k = p.tienda_id.toString();
  (productosPorTienda[k] = productosPorTienda[k] || []).push(p);
}

const pedidosDocs = [];
for (let i = 0; i < 200; i++) {
  const cliente = clientesDocs[Math.floor(rnd() * clientesDocs.length)];
  const tienda = pick(tiendas);
  const disponibles = productosPorTienda[tienda._id.toString()] || [];
  if (disponibles.length === 0) continue;

  const nItems = 1 + Math.floor(rnd() * Math.min(3, disponibles.length));
  const seleccion = shuffle(disponibles).slice(0, nItems);
  let total = 0;
  const items = seleccion.map(p => {
    const cantidad = 1 + Math.floor(rnd() * 3); // 1..3 unidades
    const subtotal = money(p.precio * cantidad);
    total += subtotal;
    return {
      producto_id: p._id,
      sku: p.sku,
      nombre: p.nombre,
      categoria: p.categoria,
      cantidad: NumberInt(cantidad),
      precio_unitario: p.precio,
      subtotal: subtotal
    };
  });
  total = money(total);

  const estado = estadosPool[i];
  const fecha = new Date(Date.UTC(2026, 7, 1) + i * 12 * 60 * 60 * 1000); // cada 12h desde 2026-08-01
  const pedido = {
    numero_orden: "ORD-G2026-" + String(i + 1).padStart(4, "0"),
    cliente_id: cliente.cliente_id,
    tienda_id: tienda._id,
    direccion_entrega: {
      distrito: cliente.distrito,
      ciudad: "Lima",
      direccion: `Av. Gamer Setup ${120 + i * 5}`
    },
    items: items,
    total: total,
    estado: estado,
    metodo_pago: pick(metodosPago),
    fecha_creacion: fecha
  };

  if (estado === "EN_CAMINO" || estado === "ENTREGADO") {
    pedido.repartidor_id = pick(repartidoresActivos).repartidor_id;
  }
  if (estado === "ENTREGADO") {
    pedido.fecha_entrega = new Date(fecha.getTime() + (35 + Math.floor(rnd() * 35)) * 60 * 1000);
    pedido.calificacion_cliente = rnd() > 0.2 ? 5 : 4;
  }
  pedidosDocs.push(pedido);
}

db.pedidos.bulkWrite(
  pedidosDocs.map(p => ({ replaceOne: { filter: { numero_orden: p.numero_orden }, replacement: p, upsert: true } })),
  { ordered: false }
);
print(`OK pedidos      : ${db.pedidos.countDocuments()} documentos.`);

// ----------------------------------------------------------------------------
// 6. RESUMEN Y AUDITORIA DEL DATASET
// ----------------------------------------------------------------------------
const colecciones = ["clientes", "tiendas", "productos", "repartidores", "pedidos"];
let totalDocs = 0;
print("\n--- Totales por coleccion (5 colecciones) ---");
colecciones.forEach(c => {
  const count = db.getCollection(c).countDocuments();
  totalDocs += count;
  print(`  ${c.padEnd(13)}: ${count}`);
});

print("\n--- Distribucion de pedidos por estado ---");
db.pedidos.aggregate([
  { $group: { _id: "$estado", cantidad: { $sum: 1 } } },
  { $sort: { cantidad: -1 } }
]).forEach(r => print(`  ${r._id.padEnd(15)}: ${r.cantidad}`));

print("\n--- Distribucion de pedidos por distrito ---");
db.pedidos.aggregate([
  { $group: { _id: "$direccion_entrega.distrito", cantidad: { $sum: 1 } } },
  { $sort: { cantidad: -1 } }
]).forEach(r => print(`  ${r._id.padEnd(13)}: ${r.cantidad}`));

const rango = db.pedidos.aggregate([
  { $group: { _id: null, min: { $min: "$fecha_creacion" }, max: { $max: "$fecha_creacion" } } }
]).next();
print(`\nRango de fechas: ${rango.min.toISOString()} -> ${rango.max.toISOString()}`);
print(`TOTAL DE DOCUMENTOS EN megashop_gaming_db: ${totalDocs}`);
print("=".repeat(75) + "\n");
