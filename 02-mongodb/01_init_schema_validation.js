/**
 * ============================================================================
 * MEGASHOP - MONGODB 7.0 INITIALIZATION & SCHEMA VALIDATION (5 COLECCIONES)
 * Bases de Datos no Relacionales | Zegel (Ciclo 2026-II)
 * ============================================================================
 * Script idempotente: crea cada coleccion con $jsonSchema o actualiza su
 * validador con collMod si ya existe. Define indices unicos, multikey y ESR.
 * ============================================================================
 */

db = db.getSiblingDB("megashop_db");

print("\n--- Inicializando 5 colecciones con validacion $jsonSchema e indices ESR ---");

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

// 1. Coleccion: comercios
ensureCollection("comercios", {
  bsonType: "object",
  required: ["nombre", "categoria", "ruc", "direccion", "activo"],
  properties: {
    nombre: { bsonType: "string", description: "Nombre comercial obligatorio" },
    categoria: { enum: ["Restaurante", "Supermercado", "Farmacia", "Tecnologia"], description: "Categoria permitida" },
    ruc: { bsonType: "string", pattern: "^[0-9]{11}$", description: "RUC peruano de 11 digitos" },
    direccion: {
      bsonType: "object",
      required: ["distrito", "ciudad"],
      properties: {
        distrito: { bsonType: "string" },
        ciudad: { bsonType: "string" },
        coordenadas: {
          bsonType: "array",
          minItems: 2,
          maxItems: 2,
          items: { bsonType: "number" }
        }
      }
    },
    activo: { bsonType: "bool" }
  }
});

// 2. Coleccion: productos (Catalogo Polimorfico)
ensureCollection("productos", {
  bsonType: "object",
  required: ["comercio_id", "sku", "nombre", "precio", "stock"],
  properties: {
    comercio_id: { bsonType: "objectId" },
    sku: { bsonType: "string" },
    nombre: { bsonType: "string" },
    precio: { bsonType: "number", minimum: 0 },
    stock: { bsonType: "int", minimum: 0 },
    especificaciones: { bsonType: "object" },
    tags: { bsonType: "array", items: { bsonType: "string" } }
  }
});

// 3. Coleccion: clientes
ensureCollection("clientes", {
  bsonType: "object",
  required: ["cliente_id", "nombre", "email", "distrito", "fecha_registro"],
  properties: {
    cliente_id: { bsonType: "string", pattern: "^CLI-[0-9]+$", description: "Identificador legible CLI-XXXXX" },
    nombre: { bsonType: "string" },
    email: { bsonType: "string", pattern: "^[^@]+@[^@]+\\.[^@]+$" },
    telefono: { bsonType: "string" },
    distrito: { bsonType: "string" },
    segmento: { enum: ["NUEVO", "FRECUENTE", "VIP"] },
    fecha_registro: { bsonType: "date" },
    activo: { bsonType: "bool" }
  }
});

// 4. Coleccion: repartidores (5ta coleccion)
ensureCollection("repartidores", {
  bsonType: "object",
  required: ["repartidor_id", "nombre", "dni", "vehiculo", "distrito_base", "calificacion_promedio", "estado", "fecha_ingreso"],
  properties: {
    repartidor_id: { bsonType: "string", pattern: "^REP-[0-9]{3,}$", description: "Codigo unico REP-XXX" },
    nombre: { bsonType: "string" },
    dni: { bsonType: "string", pattern: "^[0-9]{8}$", description: "DNI peruano de 8 digitos" },
    telefono: { bsonType: "string" },
    vehiculo: { enum: ["MOTO", "BICICLETA", "AUTO"] },
    distrito_base: { bsonType: "string" },
    calificacion_promedio: { bsonType: "number", minimum: 0, maximum: 5 },
    estado: { enum: ["DISPONIBLE", "EN_RUTA", "INACTIVO"] },
    fecha_ingreso: { bsonType: "date" }
  }
});

// 5. Coleccion: pedidos (Documentos con subdocumentos embebidos + referencias)
ensureCollection("pedidos", {
  bsonType: "object",
  required: ["numero_orden", "cliente_id", "comercio_id", "items", "total", "estado", "fecha_creacion"],
  properties: {
    numero_orden: { bsonType: "string" },
    cliente_id: { bsonType: "string" },
    comercio_id: { bsonType: "objectId" },
    repartidor_id: { bsonType: "string", pattern: "^REP-[0-9]{3,}$" },
    ubicacion: {
      bsonType: "object",
      required: ["distrito", "ciudad"],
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
        required: ["producto_id", "nombre", "cantidad", "precio_unitario", "subtotal"],
        properties: {
          producto_id: { bsonType: "objectId" },
          nombre: { bsonType: "string" },
          cantidad: { bsonType: "int", minimum: 1 },
          precio_unitario: { bsonType: "number", minimum: 0 },
          subtotal: { bsonType: "number", minimum: 0 }
        }
      }
    },
    total: { bsonType: "number", minimum: 0 },
    estado: { enum: ["PENDIENTE", "CONFIRMADO", "EN_PREPARACION", "EN_CAMINO", "ENTREGADO", "CANCELADO"] },
    metodo_pago: { enum: ["TARJETA", "YAPE_PLIN", "EFECTIVO"] },
    fecha_creacion: { bsonType: "date" },
    fecha_entrega: { bsonType: "date" },
    fecha_actualizacion: { bsonType: "date" },
    calificacion_cliente: { bsonType: "number", minimum: 1, maximum: 5 }
  }
});

// Indices unicos, multikey y compuestos (incluyendo Regla ESR: Equality -> Sort -> Range)
db.comercios.createIndex({ ruc: 1 }, { unique: true });
db.comercios.createIndex({ categoria: 1, activo: 1 });

db.productos.createIndex({ sku: 1 }, { unique: true });
db.productos.createIndex({ comercio_id: 1, precio: 1 });
db.productos.createIndex({ tags: 1 });

db.clientes.createIndex({ cliente_id: 1 }, { unique: true });
db.clientes.createIndex({ distrito: 1, segmento: 1 });

db.repartidores.createIndex({ repartidor_id: 1 }, { unique: true });
db.repartidores.createIndex({ dni: 1 }, { unique: true });
db.repartidores.createIndex({ distrito_base: 1, estado: 1, calificacion_promedio: -1 });

db.pedidos.createIndex({ numero_orden: 1 }, { unique: true });
db.pedidos.createIndex({ cliente_id: 1, fecha_creacion: -1 });
db.pedidos.createIndex({ estado: 1, fecha_creacion: -1, total: 1 }); // Regla ESR: E(estado) S(fecha) R(total)
db.pedidos.createIndex({ "ubicacion.distrito": 1, fecha_creacion: -1, total: 1 }); // Regla ESR por distrito
db.pedidos.createIndex({ repartidor_id: 1, fecha_creacion: -1 });

print("\nColecciones activas en megashop_db:");
["comercios", "productos", "clientes", "repartidores", "pedidos"].forEach(c => {
  print(`  - ${c}: ${db.getCollection(c).getIndexes().length} indices`);
});
print("OK: 5 colecciones e indices ESR inicializados exitosamente en megashop_db.\n");
