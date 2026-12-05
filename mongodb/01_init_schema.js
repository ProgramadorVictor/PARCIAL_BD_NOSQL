/**
 * ============================================================================
 * MEGASHOP GAMING (GRUPO 06) - MONGODB 7.0 SCRIPT 01: ESQUEMAS E INDICES ESR
 * Bases de Datos no Relacionales | Zegel (Ciclo 2026-II)
 * ============================================================================
 * Script idempotente: crea o actualiza las 5 colecciones con validacion
 * estricta $jsonSchema y define indices unicos, multikey y compuestos (ESR).
 * ============================================================================
 */

db = db.getSiblingDB("megashop_gaming_db");

print("\n" + "=".repeat(75));
print("MEGASHOP GAMING - INICIALIZANDO 5 COLECCIONES ($jsonSchema) E INDICES ESR");
print("=".repeat(75));

function ensureCollection(name, jsonSchema) {
  const validator = { $jsonSchema: jsonSchema };
  if (db.getCollectionNames().includes(name)) {
    db.runCommand({
      collMod: name,
      validator: validator,
      validationLevel: "strict",
      validationAction: "error"
    });
    print(`OK [actualizada] coleccion '${name}' (collMod).`);
  } else {
    db.createCollection(name, {
      validator: validator,
      validationLevel: "strict",
      validationAction: "error"
    });
    print(`OK [creada] coleccion '${name}'.`);
  }
}

// 1. Coleccion: clientes
ensureCollection("clientes", {
  bsonType: "object",
  required: ["cliente_id", "nombre", "email", "distrito", "nivel_gamer", "plataforma_preferida", "fecha_registro", "activo"],
  properties: {
    cliente_id: { bsonType: "string", pattern: "^CLI-G[0-9]{3,}$", description: "Codigo unico CLI-GXXX" },
    nombre: { bsonType: "string" },
    email: { bsonType: "string", pattern: "^[^@]+@[^@]+\\.[^@]+$" },
    telefono: { bsonType: "string" },
    distrito: { bsonType: "string" },
    nivel_gamer: { enum: ["CASUAL", "ENTHUSIAST", "PRO_VIP"] },
    plataforma_preferida: { enum: ["PC", "PLAYSTATION", "XBOX", "NINTENDO"] },
    fecha_registro: { bsonType: "date" },
    activo: { bsonType: "bool" }
  }
});

// 2. Coleccion: tiendas (sucursales especializadas MegaShop Gaming)
ensureCollection("tiendas", {
  bsonType: "object",
  required: ["tienda_id", "nombre", "especialidad", "ruc", "ubicacion", "horario", "activo"],
  properties: {
    tienda_id: { bsonType: "string", pattern: "^TDA-[0-9]{3,}$", description: "Codigo de sucursal TDA-XXX" },
    nombre: { bsonType: "string" },
    especialidad: { enum: ["Hardware PC", "Perifericos", "Consolas", "Monitores", "Ergonomia"] },
    ruc: { bsonType: "string", pattern: "^[0-9]{11}$", description: "RUC peruano de 11 digitos" },
    ubicacion: {
      bsonType: "object",
      required: ["distrito", "ciudad", "direccion"],
      properties: {
        distrito: { bsonType: "string" },
        ciudad: { bsonType: "string" },
        direccion: { bsonType: "string" },
        coordenadas: {
          bsonType: "array",
          minItems: 2,
          maxItems: 2,
          items: { bsonType: "number" }
        }
      }
    },
    horario: { bsonType: "string" },
    activo: { bsonType: "bool" }
  }
});

// 3. Coleccion: productos (Catalogo Polimorfico Gaming)
ensureCollection("productos", {
  bsonType: "object",
  required: ["tienda_id", "sku", "nombre", "marca", "categoria", "precio", "stock", "especificaciones", "tags"],
  properties: {
    tienda_id: { bsonType: "objectId" },
    sku: { bsonType: "string" },
    nombre: { bsonType: "string" },
    marca: { bsonType: "string" },
    categoria: { enum: ["GPU_HARDWARE", "PERIFERICOS", "MONITORES", "CONSOLAS", "SILLAS_SETUP"] },
    precio: { bsonType: "number", minimum: 0 },
    stock: { bsonType: "int", minimum: 0 },
    especificaciones: { bsonType: "object" },
    tags: { bsonType: "array", items: { bsonType: "string" } }
  }
});

// 4. Coleccion: repartidores (Flota certificada para hardware fragil)
ensureCollection("repartidores", {
  bsonType: "object",
  required: ["repartidor_id", "nombre", "dni", "telefono", "vehiculo", "distrito_base", "calificacion_promedio", "estado", "certificado_fragil", "fecha_ingreso"],
  properties: {
    repartidor_id: { bsonType: "string", pattern: "^REP-G[0-9]{2,}$", description: "Codigo unico REP-GXX" },
    nombre: { bsonType: "string" },
    dni: { bsonType: "string", pattern: "^[0-9]{8}$", description: "DNI peruano de 8 digitos" },
    telefono: { bsonType: "string" },
    vehiculo: { enum: ["AUTO_ASEGURADO", "FURGONETA", "MOTO_COFRE"] },
    distrito_base: { bsonType: "string" },
    calificacion_promedio: { bsonType: "number", minimum: 0, maximum: 5 },
    estado: { enum: ["DISPONIBLE", "EN_RUTA", "INACTIVO"] },
    certificado_fragil: { bsonType: "bool" },
    fecha_ingreso: { bsonType: "date" }
  }
});

// 5. Coleccion: pedidos (Modelo Hibrido: Referencias + Snapshot Embebido)
ensureCollection("pedidos", {
  bsonType: "object",
  required: ["numero_orden", "cliente_id", "tienda_id", "direccion_entrega", "items", "total", "estado", "metodo_pago", "fecha_creacion"],
  properties: {
    numero_orden: { bsonType: "string" },
    cliente_id: { bsonType: "string", pattern: "^CLI-G[0-9]{3,}$" },
    tienda_id: { bsonType: "objectId" },
    repartidor_id: { bsonType: "string", pattern: "^REP-G[0-9]{2,}$" },
    direccion_entrega: {
      bsonType: "object",
      required: ["distrito", "ciudad", "direccion"],
      properties: {
        distrito: { bsonType: "string" },
        ciudad: { bsonType: "string" },
        direccion: { bsonType: "string" }
      }
    },
    items: {
      bsonType: "array",
      minItems: 1,
      items: {
        bsonType: "object",
        required: ["producto_id", "sku", "nombre", "categoria", "cantidad", "precio_unitario", "subtotal"],
        properties: {
          producto_id: { bsonType: "objectId" },
          sku: { bsonType: "string" },
          nombre: { bsonType: "string" },
          categoria: { bsonType: "string" },
          cantidad: { bsonType: "int", minimum: 1 },
          precio_unitario: { bsonType: "number", minimum: 0 },
          subtotal: { bsonType: "number", minimum: 0 }
        }
      }
    },
    total: { bsonType: "number", minimum: 0 },
    estado: { enum: ["PENDIENTE", "CONFIRMADO", "EN_PREPARACION", "EN_CAMINO", "ENTREGADO", "CANCELADO"] },
    metodo_pago: { enum: ["TARJETA_CREDITO", "YAPE_PLIN", "TRANSFERENCIA", "CUOTAS_SIN_INTERES"] },
    fecha_creacion: { bsonType: "date" },
    fecha_entrega: { bsonType: "date" },
    fecha_actualizacion: { bsonType: "date" },
    calificacion_cliente: { bsonType: "number", minimum: 1, maximum: 5 }
  }
});

// Indices unicos, multikey y compuestos (Regla ESR: Equality -> Sort -> Range)
db.clientes.createIndex({ cliente_id: 1 }, { unique: true });
db.clientes.createIndex({ distrito: 1, nivel_gamer: 1 });

db.tiendas.createIndex({ tienda_id: 1 }, { unique: true });
db.tiendas.createIndex({ ruc: 1 }, { unique: true });
db.tiendas.createIndex({ especialidad: 1, activo: 1 });

db.productos.createIndex({ sku: 1 }, { unique: true });
db.productos.createIndex({ categoria: 1, precio: 1 });
db.productos.createIndex({ stock: 1 });
db.productos.createIndex({ tags: 1 });

db.repartidores.createIndex({ repartidor_id: 1 }, { unique: true });
db.repartidores.createIndex({ dni: 1 }, { unique: true });
db.repartidores.createIndex({ distrito_base: 1, estado: 1, calificacion_promedio: -1 });

db.pedidos.createIndex({ numero_orden: 1 }, { unique: true });
db.pedidos.createIndex({ cliente_id: 1, fecha_creacion: -1 });
db.pedidos.createIndex({ estado: 1, fecha_creacion: -1, total: 1 }); // Regla ESR: E(estado) S(fecha) R(total)
db.pedidos.createIndex({ "direccion_entrega.distrito": 1, fecha_creacion: -1, total: 1 }); // Regla ESR por distrito
db.pedidos.createIndex({ metodo_pago: 1, fecha_creacion: -1 });
db.pedidos.createIndex({ repartidor_id: 1, fecha_creacion: -1 });

print("\nIndices configurados por coleccion:");
["clientes", "tiendas", "productos", "repartidores", "pedidos"].forEach(c => {
  print(`  - ${c.padEnd(13)}: ${db.getCollection(c).getIndexes().length} indices`);
});
print("OK: Esquemas e indices ESR inicializados en megashop_gaming_db.");
print("=".repeat(75) + "\n");
