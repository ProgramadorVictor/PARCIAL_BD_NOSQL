# 🛒 Proyecto MegaShop — Arquitectura NoSQL Políglota (MongoDB + Redis)

## 📋 Datos Generales del Proyecto

| Campo | Detalle |
| :--- | :--- |
| **Proyecto** | MegaShop — Marketplace de Delivery con Persistencia Políglota |
| **Evaluación** | Evaluación Parcial — Bases de Datos no Relacionales |
| **Institución / Ciclo** | Escuela de Tecnología — Zegel \| 5to Ciclo \| Ciclo 2026-II |
| **Docente Titular** | Ing. Félix Rafael Contreras Martínez |
| **Stack Principal** | MongoDB 7.0 (Documental) + Redis 7.2 Stack (Clave-Valor en Memoria) + Docker Compose |
| **Repositorio GitHub** | [https://github.com/ProgramadorVictor/PARCIAL_BD_NOSQL](https://github.com/ProgramadorVictor/PARCIAL_BD_NOSQL) |

## 👥 Integrantes del Grupo

| N.° | Integrante |
| :---: | :--- |
| **1** | **Cristian Aiquipa** |
| **2** | **Zair Collao** |
| **3** | **Victor Ibarra** |
| **4** | **Diego Arista** |

---

## 🏛️ Arquitectura y Distribución del Dataset (285 Documentos BSON + 10 Patrones Clave-Valor)

La solución implementa una **arquitectura híbrida de persistencia políglota** con **285 documentos BSON en MongoDB** (superando el mínimo de 200 registros de la rúbrica) y **10 patrones clave-valor (14 entradas de prueba) en Redis**:

| Motor NoSQL | Colección / Patrón de Clave | Tipo | Registros | Descripción Técnica |
| :--- | :--- | :---: | :---: | :--- |
| **MongoDB** | `clientes` | `BSON` | **30** | Datos maestros (`CLI-10001` a `CLI-10030`) con segmento (`NUEVO`, `FRECUENTE`, `VIP`), distrito, contacto y validador `$jsonSchema`. |
| **MongoDB** | `comercios` | `BSON` | **8** | Negocios afiliados (4 base + 4 seed) en 4 categorías (`Restaurante`, `Supermercado`, `Farmacia`, `Tecnologia`) con subdocumento embebido `direccion` y `coordenadas`. |
| **MongoDB** | `productos` | `BSON` | **25** | Catálogo polimórfico (9 base + 16 seed) con `sku` único, referencia `comercio_id`, subdocumento variable `especificaciones` y array indexado `tags`. |
| **MongoDB** | `repartidores` | `BSON` | **16** | Flota de delivery (`REP-001` a `REP-016`) con `dni` único, vehículo (`MOTO`, `BICICLETA`, `AUTO`), `distrito_base`, `calificacion_promedio` y `estado`. |
| **MongoDB** | `pedidos` | `BSON` | **206** | Modelo híbrido (`ORD-2026-0001..0006` y `ORD-2026-1001..1200`): referencias (`cliente_id`, `comercio_id`, `repartidor_id`) + snapshot embebido de `items[]` y `ubicacion`, con índices compuestos ESR. |
| **Redis** | `session:usr_*` | `STRING (JSON)` | **1** *(demo)* | Sesión activa del usuario en memoria RAM (`TTL: 1h / 3600s`). |
| **Redis** | `token:pwd_reset:usr_*` | `STRING` | **1** *(demo)* | Token temporal de recuperación de contraseña (`TTL: 15m / 900s`). |
| **Redis** | `views:prod:*` | `STRING (INT)` | **1** *(demo)* | Contadores atómicos de visitas por producto (`INCR`, `INCRBY`). |
| **Redis** | `cart:usr_*` | `HASH` | **1** *(demo)* | Carrito de compras mutable por SKU (`HSET`, `HINCRBY`, `HDEL`, `TTL: 30m / 1800s`). |
| **Redis** | `ranking:repartidores` | `ZSET` | **4** *(miembros)* | Leaderboard en tiempo real de repartidores ordenado en `O(log N)` (`ZADD`, `ZREVRANGE`, `ZINCRBY`). |
| **Redis** | `notificaciones:usr_*` | `LIST` | **2** *(mensajes)* | Cola FIFO de notificaciones de despacho (`LPUSH`, `LRANGE`, `RPOP`). |
| **Redis** | `cache:comercios:*` | `STRING (JSON)` | **1** *(demo)* | Caché Cache-Aside de consultas MongoDB (`TTL: 5m / 300s` + persistencia RDB/AOF). |
| **Redis** | `cliente:activo:CLI-*` | `STRING (JSON)` | **1** *(demo)* | Perfil de cliente activo en memoria RAM para checkout rápido (`TTL: 1h / 3600s`). |
| **Redis** | `pedido:estado:ORD-*` | `HASH` | **1** *(demo)* | Estado en vivo de pedido activo, repartidor, distrito y total (`TTL: 2h / 7200s`). |
| **Redis** | `repartidor:metricas:REP-*` | `HASH` | **1** *(demo)* | Métricas diarias atómicas de entregas por repartidor (`HINCRBY`). |
| **Total** | **5 colecciones + 10 patrones** | **BSON / RAM** | **285 + 14** | **285 documentos BSON persistentes en MongoDB + 14 entradas en memoria en Redis**. |

### 📊 Distribución de Pedidos del Dataset

#### Por Estado (200 pedidos generados en `09_seed_200_registros.js`)

| Estado | Cantidad | Porcentaje |
| :--- | :---: | :---: |
| `ENTREGADO` | **80** | 40.0% |
| `PENDIENTE` | **25** | 12.5% |
| `CONFIRMADO` | **25** | 12.5% |
| `EN_PREPARACION` | **25** | 12.5% |
| `EN_CAMINO` | **25** | 12.5% |
| `CANCELADO` | **20** | 10.0% |
| **Total** | **200** | **100%** |

#### Por Distrito (206 pedidos totales incluyendo los 6 base)

| Distrito | Miraflores | La Molina | Surco | San Isidro | Barranco | Jesus Maria | Lince | San Borja | **Total** |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Pedidos** | 32 | 29 | 28 | 26 | 24 | 24 | 22 | 21 | **206** |

---

## 🚀 Guía de Inicio Rápido y Ejecución Completa (Docker, MongoDB y Redis)

### Resumen del Flujo de Ejecución

| Paso | Acción | Motor / Herramienta | Script o Comando Principal |
| :---: | :--- | :--- | :--- |
| **1** | Clonar el repositorio | Git | `git clone https://github.com/ProgramadorVictor/PARCIAL_BD_NOSQL.git` |
| **2** | Levantar contenedores del Parcial | Docker Compose | `docker compose up -d mongo-megashop redis-megashop` |
| **3** | Crear esquemas e índices ESR | MongoDB 7.0 | `02-mongodb/01_init_schema_validation.js` |
| **4** | Cargar datos base y dataset (>=200) | MongoDB 7.0 | `02_seed_catalogo_pedidos.js` → `09_seed_200_registros.js` |
| **5** | Ejecutar consultas y auditoría ESR | MongoDB 7.0 | `02-mongodb/10_consultas_evaluacion.js` |
| **6** | Ejecutar operaciones en memoria RAM | Redis 7.2 Stack | `03-redis/01_*.redis` hasta `05_estados_pedidos.redis` |

### Conectividad, Puertos y Credenciales

| Servicio | Contenedor | Puerto(s) Host | Credenciales / Base de Datos | GUI / CLI |
| :--- | :--- | :---: | :--- | :--- |
| **MongoDB 7.0** | `mongo-megashop` | `27017` | Usuario: `admin` / Clave: `zegel2026` / DB: `megashop_db` | `mongosh` / Compass: `mongodb://admin:zegel2026@localhost:27017/?authSource=admin` |
| **Redis 7.2 Stack** | `redis-megashop` | `6379`, `8001` | Clave: `redis2026` *(sin usuario)* | `redis-cli` / Redis Insight: [http://localhost:8001](http://localhost:8001) |
| **Cassandra 4.1** *(Bloque 2)* | `cassandra-megashop` | `9042` | Usuario: `cassandra` / Clave: `cassandra` | `cqlsh` |
| **Neo4j 5.15** *(Bloque 2)* | `neo4j-megashop` | `7474`, `7687` | Usuario: `neo4j` / Clave: `zegel2026` | Browser: [http://localhost:7474](http://localhost:7474) |

---

### Paso 1 y 2 — Clonar y levantar Docker (Windows / Linux / macOS)

Requisitos previos: **Docker Desktop** iniciado y **Git** instalado.

```bash
# 1. Clonar e ingresar al proyecto
git clone https://github.com/ProgramadorVictor/PARCIAL_BD_NOSQL.git
cd PARCIAL_BD_NOSQL

# 2. Levantar los contenedores del Parcial (MongoDB y Redis)
docker compose up -d mongo-megashop redis-megashop

# 3. Verificar que estén corriendo
docker compose ps
```

> Para levantar todo el stack multimodelo (incluyendo Cassandra y Neo4j del Bloque 2), usa `docker compose up -d`.

---

### Paso 3 — Inicializar MongoDB, cargar los 285 documentos y ejecutar consultas

Los scripts están montados en `/scripts/mongodb` dentro del contenedor. Los siguientes comandos funcionan igual en **PowerShell (Windows)** y **Bash (Linux / macOS / Git Bash)**:

```bash
# 1. Inicializar 5 colecciones ($jsonSchema) e índices (incluyendo regla ESR) — idempotente
docker exec -i mongo-megashop mongosh -u admin -p zegel2026 --authenticationDatabase admin --quiet --file /scripts/mongodb/01_init_schema_validation.js

# 2. Cargar catálogo y pedidos base (4 comercios, 9 productos, 6 pedidos)
docker exec -i mongo-megashop mongosh -u admin -p zegel2026 --authenticationDatabase admin --quiet --file /scripts/mongodb/02_seed_catalogo_pedidos.js

# 3. Cargar dataset de evaluación (285 documentos distribuidos en 5 colecciones) — idempotente
docker exec -i mongo-megashop mongosh -u admin -p zegel2026 --authenticationDatabase admin --quiet --file /scripts/mongodb/09_seed_200_registros.js

# 4. Ejecutar las consultas de evaluación + auditoría ESR (.explain)
docker exec -i mongo-megashop mongosh -u admin -p zegel2026 --authenticationDatabase admin --quiet --file /scripts/mongodb/10_consultas_evaluacion.js
```

**Verificación rápida de conteos y acceso a `mongosh`:**

```bash
# Salida esperada: clientes: 30 | comercios: 8 | productos: 25 | repartidores: 16 | pedidos: 206
docker exec mongo-megashop mongosh -u admin -p zegel2026 --authenticationDatabase admin --quiet --eval "const d=db.getSiblingDB('megashop_db'); ['clientes','comercios','productos','repartidores','pedidos'].forEach(c=>print(c+': '+d.getCollection(c).countDocuments()))"

# Abrir consola interactiva de MongoDB
docker exec -it mongo-megashop mongosh -u admin -p zegel2026 --authenticationDatabase admin megashop_db
```

---

### Paso 4 — Ejecutar los 5 scripts de Redis

**En PowerShell (Windows):**

```powershell
Get-Content -Raw .\03-redis\01_sesiones_y_tokens.redis | docker exec -i redis-megashop redis-cli -a redis2026 --no-auth-warning
Get-Content -Raw .\03-redis\02_carritos_compra_hashes.redis | docker exec -i redis-megashop redis-cli -a redis2026 --no-auth-warning
Get-Content -Raw .\03-redis\03_ranking_repartidores_sorted_sets.redis | docker exec -i redis-megashop redis-cli -a redis2026 --no-auth-warning
Get-Content -Raw .\03-redis\04_cache_aside_y_persistencia.redis | docker exec -i redis-megashop redis-cli -a redis2026 --no-auth-warning
Get-Content -Raw .\03-redis\05_estados_pedidos.redis | docker exec -i redis-megashop redis-cli -a redis2026 --no-auth-warning
```

**En Bash (Linux / macOS / Git Bash):**

```bash
docker exec -i redis-megashop sh -c "redis-cli -a redis2026 --no-auth-warning < /scripts/redis/01_sesiones_y_tokens.redis"
docker exec -i redis-megashop sh -c "redis-cli -a redis2026 --no-auth-warning < /scripts/redis/02_carritos_compra_hashes.redis"
docker exec -i redis-megashop sh -c "redis-cli -a redis2026 --no-auth-warning < /scripts/redis/03_ranking_repartidores_sorted_sets.redis"
docker exec -i redis-megashop sh -c "redis-cli -a redis2026 --no-auth-warning < /scripts/redis/04_cache_aside_y_persistencia.redis"
docker exec -i redis-megashop sh -c "redis-cli -a redis2026 --no-auth-warning < /scripts/redis/05_estados_pedidos.redis"
```

**Consola interactiva, Redis Insight y Benchmark:**

```bash
# Abrir consola interactiva redis-cli
docker exec -it redis-megashop redis-cli -a redis2026

# Benchmark opcional en memoria RAM (10,000 operaciones SET/GET)
docker exec -it redis-megashop redis-benchmark -a redis2026 -t set,get -n 10000 -q
```

> **Interfaz gráfica Redis Insight:** abre [http://localhost:8001](http://localhost:8001), deja **Username vacío**, coloca Password `redis2026` y presiona **Apply Changes** para explorar `Browser` y `Workbench`.

---

### Paso 5 — Comandos Útiles de Mantenimiento y Backups

| Acción | Windows (PowerShell) | Linux / macOS (Bash) |
| :--- | :--- | :--- |
| **Detener contenedores** *(conserva datos)* | `docker compose down` | `docker compose down` |
| **Reiniciar desde cero** *(borra volúmenes)* | `docker compose down -v; docker compose up -d mongo-megashop redis-megashop` | `docker compose down -v && docker compose up -d mongo-megashop redis-megashop` |
| **Backup comprimido MongoDB** | `.\02-mongodb\06_backup_automatico_megashop.ps1` | `bash 02-mongodb/06_backup_automatico_megashop.sh` |
| **Restaurar backup MongoDB** | `.\02-mongodb\07_restaurar_backup_megashop.ps1` | `bash 02-mongodb/07_restaurar_backup_megashop.sh` |

---

## 📘 Documentación Técnica del Proyecto (Entregable Parcial)

### a. Esquema de Datos Diseñado en MongoDB (Documentos BSON) y Redis (Clave-Valor)

#### Cuadro Resumen de Colecciones BSON (`megashop_db`)

Validación estricta (`validationLevel: "strict"`, `validationAction: "error"`) definida en [`02-mongodb/01_init_schema_validation.js`](02-mongodb/01_init_schema_validation.js):

| Colección | Docs | Validación `$jsonSchema` (Campos Clave) | Índices Definidos |
| :--- | :---: | :--- | :--- |
| `clientes` | **30** | `cliente_id` (`^CLI-[0-9]+$`), `nombre`, `email` (patrón), `distrito`, `segmento` (`NUEVO`/`FRECUENTE`/`VIP`), `fecha_registro` | `cliente_id` (único), `{ distrito: 1, segmento: 1 }` |
| `comercios` | **8** | `nombre`, `categoria` (enum), `ruc` (11 dígitos), `direccion` (`distrito`, `ciudad`, `coordenadas[2]`), `activo` | `ruc` (único), `{ categoria: 1, activo: 1 }` |
| `productos` | **25** | `comercio_id` (`objectId`), `sku`, `nombre`, `precio >= 0`, `stock` (`int >= 0`), `especificaciones` (polimórfico), `tags[]` | `sku` (único), `{ comercio_id: 1, precio: 1 }`, `{ tags: 1 }` (multikey) |
| `repartidores` | **16** | `repartidor_id` (`^REP-[0-9]{3,}$`), `dni` (8 dígitos), `vehiculo` (`MOTO`/`BICICLETA`/`AUTO`), `calificacion_promedio` (`0..5`), `estado` | `repartidor_id` (único), `dni` (único), `{ distrito_base: 1, estado: 1, calificacion_promedio: -1 }` |
| `pedidos` | **206** | `numero_orden`, `cliente_id`, `comercio_id`, `items[]` (`minItems: 1`), `total >= 0`, `estado` (6 estados), `fecha_creacion` | `numero_orden` (único), `{ cliente_id: 1, fecha_creacion: -1 }`, `{ estado: 1, fecha_creacion: -1, total: 1 }` (**ESR**), `{ "ubicacion.distrito": 1, fecha_creacion: -1, total: 1 }` (**ESR**), `{ repartidor_id: 1, fecha_creacion: -1 }` |

#### Decisión de Modelado: Embebido vs. Referenciado

| Estrategia | Campos / Relaciones | Justificación Técnica |
| :--- | :--- | :--- |
| **Documentos Embebidos** | `pedidos.items[]`, `pedidos.ubicacion`, `comercios.direccion`, `productos.especificaciones` | Se consultan siempre junto al documento padre en **1 sola lectura**. En `pedidos.items[]` actúan como **snapshot histórico inmutable** (si cambia el precio en catálogo, la orden pagada no se altera) y su tamaño es acotado (< 16 MB). |
| **Referencias** | `pedidos.cliente_id`, `pedidos.comercio_id`, `pedidos.repartidor_id`, `productos.comercio_id`, `items[].producto_id` | Entidades compartidas que cambian de forma independiente (stock, precios, estado del repartidor). Se cruzan con `$lookup` solo en pipelines analíticos. |

#### Ejemplos de Documentos BSON por Colección

```javascript
// 1. clientes
{
  "_id": ObjectId("..."),
  "cliente_id": "CLI-10007",
  "nombre": "Pedro Vargas",
  "email": "pedro.vargas6@megashop.pe",
  "telefono": "910000822",
  "distrito": "Jesus Maria",
  "segmento": "FRECUENTE",
  "fecha_registro": ISODate("2026-01-31T00:00:00Z"),
  "activo": true
}

// 2. comercios
{
  "_id": ObjectId("..."),
  "nombre": "Burger Master Gourmet",
  "categoria": "Restaurante",
  "ruc": "20123456789",
  "direccion": { "distrito": "Miraflores", "ciudad": "Lima", "coordenadas": [-12.1215, -77.0305] },
  "activo": true
}

// 3. productos (catálogo polimórfico)
{
  "_id": ObjectId("..."),
  "comercio_id": ObjectId("..."),
  "sku": "BM-001",
  "nombre": "Hamburguesa Doble Angus",
  "precio": 34.50,
  "stock": NumberInt(50),
  "especificaciones": { "calorias": 850, "tipo_carne": "Angus" },
  "tags": ["hamburguesa", "gourmet", "angus"]
}

// 4. repartidores
{
  "_id": ObjectId("..."),
  "repartidor_id": "REP-001",
  "nombre": "Pedro Gomez",
  "dni": "72451890",
  "telefono": "987111001",
  "vehiculo": "MOTO",
  "distrito_base": "Miraflores",
  "calificacion_promedio": 4.95,
  "estado": "EN_RUTA",
  "fecha_ingreso": ISODate("2026-01-10T00:00:00Z")
}

// 5. pedidos (híbrido: referencias + ítems embebidos)
{
  "_id": ObjectId("..."),
  "numero_orden": "ORD-2026-1179",
  "cliente_id": "CLI-10007",
  "comercio_id": ObjectId("..."),
  "repartidor_id": "REP-001",
  "ubicacion": { "distrito": "Jesus Maria", "ciudad": "Lima", "direccion": "Av. Principal 1346" },
  "items": [
    { "producto_id": ObjectId("..."), "nombre": "Aceite de Oliva Extra Virgen 500ml", "cantidad": NumberInt(2), "precio_unitario": 32.00, "subtotal": 64.00 },
    { "producto_id": ObjectId("..."), "nombre": "Pack Leche Entera 1L x6", "cantidad": NumberInt(2), "precio_unitario": 28.90, "subtotal": 57.80 }
  ],
  "total": 121.80,
  "estado": "EN_CAMINO",
  "metodo_pago": "TARJETA",
  "fecha_creacion": ISODate("2026-10-29T00:00:00Z")
}
```

#### Cuadro de Estructuras Clave-Valor en Redis (`redis-megashop`)

| Patrón de Clave | Estructura | TTL | Operaciones Clave | Función en MegaShop |
| :--- | :--- | :---: | :--- | :--- |
| `session:usr:{id}` | `STRING` (JSON) | `3600s` | `SET ... EX`, `GET`, `TTL` | Sesión de usuario con expiración automática. |
| `token:pwd_reset:usr:{id}` | `STRING` | `900s` | `SET ... EX`, `GET`, `TTL` | Token temporal de recuperación de contraseña. |
| `views:prod:{sku}` | `STRING` (entero) | — | `SET`, `INCR`, `INCRBY` | Contadores atómicos de vistas en tiempo real. |
| `cart:usr:{id}` | `HASH` | `1800s` | `HSET`, `HINCRBY`, `HDEL`, `HGETALL` | Carrito mutable por SKU sin reescribir JSON completo. |
| `ranking:repartidores` | `ZSET` | — | `ZADD`, `ZREVRANGE`, `ZREVRANK`, `ZINCRBY` | Leaderboard ordenado por score en `O(log N)`. |
| `notificaciones:usr:{id}` | `LIST` | — | `LPUSH`, `LRANGE`, `RPOP` | Cola FIFO de notificaciones de despacho. |
| `cache:comercios:{distrito}` | `STRING` (JSON) | `300s` | `SET ... EX`, `EXPIRE`, `PERSIST`, `BGSAVE` | Caché Cache-Aside de consultas MongoDB + RDB/AOF. |
| `cliente:activo:{cliente_id}` | `STRING` (JSON) | `3600s` | `SET ... EX`, `GET`, `TTL` | Perfil rápido en RAM para acelerar el checkout. |
| `pedido:estado:{numero_orden}` | `HASH` | `7200s` | `HSET`, `HGETALL`, `EXPIRE`, `DEL`, `SCAN` | Tracking en vivo del estado del pedido y repartidor. |
| `repartidor:metricas:{id}` | `HASH` | — | `HINCRBY`, `HGETALL` | Acumulador atómico de entregas diarias. |

---

### b. Consultas Implementadas, con Ejemplos de Resultados

#### Cuadro Resumen de Consultas y Operaciones Verificadas

| # | Motor | Consulta / Operación | Script | Resultado Verificado |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **MongoDB** | Búsqueda de pedidos por cliente (`CLI-10007`) | `10_consultas_evaluacion.js` | 12 pedidos encontrados; top 5 por `fecha_creacion` descendente. |
| **2** | **MongoDB** | Pedidos por rango de fechas (sep 2026) | `10_consultas_evaluacion.js` | 60 pedidos en el rango UTC; primeros 5 ordenados por fecha. |
| **3** | **MongoDB** | Filtro compuesto en arrays (`$elemMatch`) | `10_consultas_evaluacion.js` | Pedidos con al menos 1 ítem de `precio_unitario >= 30` y `cantidad >= 2`. |
| **4** | **MongoDB** | Agregación: facturación por distrito | `10_consultas_evaluacion.js` | 8 distritos ordenados de Barranco (`S/ 4,042.40`) a San Borja (`S/ 1,342.70`). |
| **5** | **MongoDB** | Pipelines `$unwind` + `$lookup` | `10_consultas_evaluacion.js` | Top 5 productos por ingresos (`comercios`) y Top 5 repartidores (`repartidores`). |
| **6** | **MongoDB** | Updates atómicos (`$set`, `$addToSet`, `$inc`) y `deleteOne` | `10_consultas_evaluacion.js` | `ORD-2026-0003 -> CONFIRMADO`; eliminación temporal `deletedCount: 1`. |
| **7** | **MongoDB** | Auditoría índice ESR `.explain("executionStats")` | `10_consultas_evaluacion.js` | `IXSCAN` (`estado_1_fecha_creacion_-1_total_1`), 10 docs, `0 ms`, sin `SORT` en RAM. |
| **8** | **Redis** | Sesiones, carrito Hash, ranking ZSET, Cache-Aside y tracking | `03-redis/01` a `05` | `TTL` activos, `HINCRBY`, `ZREVRANGE`, `BGSAVE`, `SET ~66,666 ops/s`. |

#### 1) Ejemplos en MongoDB ([`02-mongodb/10_consultas_evaluacion.js`](02-mongodb/10_consultas_evaluacion.js))

**Búsqueda por cliente (`CLI-10007`) y por rango de fechas (septiembre 2026):**
```javascript
// Por cliente (usa índice { cliente_id: 1, fecha_creacion: -1 })
db.pedidos.find(
  { cliente_id: "CLI-10007" },
  { _id: 0, numero_orden: 1, estado: 1, total: 1, fecha_creacion: 1, "ubicacion.distrito": 1 }
).sort({ fecha_creacion: -1 }).limit(5);

// Por rango de fechas (UTC)
db.pedidos.find(
  { fecha_creacion: { $gte: new Date("2026-09-01T00:00:00Z"), $lt: new Date("2026-10-01T00:00:00Z") } },
  { _id: 0, numero_orden: 1, cliente_id: 1, total: 1, estado: 1, fecha_creacion: 1 }
).sort({ fecha_creacion: 1 }).limit(5);
```
```text
[1] Top 5 de CLI-10007 (12 total):
ORD-2026-1179  EN_CAMINO       S/ 121.80  2026-10-29  Jesus Maria
ORD-2026-1178  EN_CAMINO       S/  60.90  2026-10-28  Jesus Maria
ORD-2026-1170  EN_CAMINO       S/ 115.40  2026-10-24  Jesus Maria
ORD-2026-1158  EN_CAMINO       S/ 179.70  2026-10-18  Jesus Maria
ORD-2026-1151  EN_PREPARACION  S/  16.80  2026-10-15  Jesus Maria

[2] Septiembre 2026 (60 total, primeros 5):
ORD-2026-1063  CLI-10025  S/ 153.00  ENTREGADO  2026-09-01T00:00:00Z
ORD-2026-1064  CLI-10027  S/ 189.00  ENTREGADO  2026-09-01T12:00:00Z
ORD-2026-1065  CLI-10030  S/  49.90  ENTREGADO  2026-09-02T00:00:00Z
ORD-2026-1066  CLI-10008  S/  60.50  ENTREGADO  2026-09-02T12:00:00Z
ORD-2026-1067  CLI-10002  S/  24.50  ENTREGADO  2026-09-03T00:00:00Z
```

**Filtro en arrays (`$elemMatch`) y Agregación de facturación por distrito:**
```javascript
// Filtro en arrays: mismo ítem con precio >= 30 y cantidad >= 2
db.pedidos.find(
  { items: { $elemMatch: { precio_unitario: { $gte: 30 }, cantidad: { $gte: 2 } } } },
  { _id: 0, numero_orden: 1, cliente_id: 1, estado: 1, total: 1, items: 1 }
).sort({ total: -1 }).limit(5);

// Agregación: facturación por distrito (excluye cancelados)
db.pedidos.aggregate([
  { $match: { estado: { $ne: "CANCELADO" } } },
  { $group: { _id: "$ubicacion.distrito", pedidos: { $sum: 1 }, facturado: { $sum: "$total" }, ticket_promedio: { $avg: "$total" } } },
  { $sort: { facturado: -1 } }
]);
```

| Distrito | Pedidos | Facturado | Ticket Promedio |
| :--- | :---: | :---: | :---: |
| Barranco | 21 | S/ 4,042.40 | S/ 192.50 |
| Lince | 21 | S/ 3,248.70 | S/ 154.70 |
| La Molina | 26 | S/ 3,175.50 | S/ 122.13 |
| San Isidro | 25 | S/ 3,105.90 | S/ 124.24 |
| Miraflores | 31 | S/ 2,899.00 | S/ 93.52 |
| Surco | 25 | S/ 2,451.50 | S/ 98.06 |
| Jesus Maria | 22 | S/ 2,312.80 | S/ 105.13 |
| San Borja | 15 | S/ 1,342.70 | S/ 89.51 |

**Pipeline multietapa (`$lookup` con `repartidores`), actualización atómica, eliminación segura y auditoría ESR:**
```javascript
// Pipeline $lookup entre pedidos y repartidores (Top 5 por entregas)
db.pedidos.aggregate([
  { $match: { estado: "ENTREGADO", repartidor_id: { $exists: true } } },
  { $lookup: { from: "repartidores", localField: "repartidor_id", foreignField: "repartidor_id", as: "repartidor_info" } },
  { $unwind: "$repartidor_info" },
  { $group: { _id: "$repartidor_id", nombre: { $first: "$repartidor_info.nombre" }, vehiculo: { $first: "$repartidor_info.vehiculo" }, entregas: { $sum: 1 }, monto_entregado: { $sum: "$total" } } },
  { $sort: { entregas: -1, monto_entregado: -1 } },
  { $limit: 5 }
]);

// Actualización atómica ($set) y eliminación segura
db.pedidos.findOneAndUpdate(
  { estado: "PENDIENTE" },
  { $set: { estado: "CONFIRMADO", fecha_actualizacion: new Date() } },
  { sort: { fecha_creacion: 1 }, returnDocument: "after" }
);
db.pedidos.deleteOne({ numero_orden: "ORD-TEST-DELETE" });

// Auditoría ESR con .explain("executionStats")
db.pedidos.find(
  { estado: "ENTREGADO", total: { $gte: 50 } },
  { _id: 0, numero_orden: 1, estado: 1, total: 1, fecha_creacion: 1 }
).sort({ fecha_creacion: -1 }).limit(10).explain("executionStats");
```
```text
[6] Pedido ORD-2026-0003 ($set) -> estado=CONFIRMADO
[7] Documentos eliminados: 1
[8] Plan de ejecucion     : LIMIT <- PROJECTION_SIMPLE <- FETCH <- IXSCAN
    Indice usado          : estado_1_fecha_creacion_-1_total_1
    Documentos examinados : 10  |  Devueltos: 10  |  Tiempo: 0 ms
    SORT en memoria RAM?  : NO (ordenado directo en B-Tree ESR)
```

#### 2) Ejemplos en Redis (`03-redis/01` a `05`)

```text
# Sesiones, TTL y contadores atómicos (01_sesiones_y_tokens.redis)
SET session:usr_9901 '{"user_id":"CLI-9901","nombre":"Carlos Sanchez","rol":"CLIENTE"}' EX 3600  -> OK
TTL session:usr_9901                                                                            -> 3600
INCRBY views:prod:BM-001 5                                                                      -> 105

# Carrito de compras en Hash (02_carritos_compra_hashes.redis)
HSET cart:usr_9901 "prod_bm_001" 2 "prod_bm_002" 1   -> (integer) 2
HINCRBY cart:usr_9901 "prod_bm_001" 1                -> (integer) 3
HDEL cart:usr_9901 "prod_bm_002"                     -> (integer) 1

# Ranking ZSET y Cola FIFO (03_ranking_repartidores_sorted_sets.redis)
ZINCRBY ranking:repartidores 0.05 "rep_maria_quispe" -> "4.93"
ZREVRANGE ranking:repartidores 0 2 WITHSCORES        -> rep_pedro_gomez (4.95), rep_maria_quispe (4.93), rep_luis_rodriguez (4.92)
RPOP notificaciones:usr_9901                         -> "Tu pedido ORD-2026-0001 fue recibido por Burger Master"

# Cache-Aside, persistencia RDB/AOF y tracking en vivo (04 y 05)
PERSIST cache:comercios:miraflores                   -> (integer) 1 (TTL = -1)
BGSAVE                                               -> Background saving started (aof_enabled:1)
HSET pedido:estado:ORD-2026-1179 estado "ENTREGADO"  -> (integer) 0
HINCRBY repartidor:metricas:REP-001 entregas_hoy 1   -> (integer) 1
```
> **Benchmark en RAM verificado (`redis-benchmark -t set,get -n 10000 -q`):** `SET` ~66,666 ops/s (`p50 = 0.351 ms`) y `GET` ~68,027 ops/s (`p50 = 0.367 ms`).

---

### c. Justificación Técnica del Modelo Elegido en Función del Problema MegaShop

MegaShop combina **datos persistentes heterogéneos** (catálogos de restaurantes, supermercados, farmacias y tecnología, más pedidos auditables) con **cargas efímeras de alta concurrencia** (sesiones, carritos, caché y tracking en hora punta). Por ello se optó por **persistencia políglota (MongoDB + Redis)**:

#### Justificación de MongoDB (Capa Documental Persistente)

| Criterio | Solución en MegaShop | Beneficio Técnico |
| :--- | :--- | :--- |
| **Esquema Polimórfico** | Subdocumento `especificaciones` libre en `productos` | Permite guardar calorías, laboratorio u origen técnico en una misma colección sin columnas nulas ni tablas EAV. |
| **Lectura Agregada** | `items[]` y `ubicacion` embebidos dentro de `pedidos` | Recupera un pedido completo en **1 consulta sin `JOIN`** y preserva el precio histórico pagado. |
| **Rendimiento ESR** | Índices `{ estado: 1, fecha_creacion: -1, total: 1 }` | Ordena directo en B-Tree sin `SORT` en memoria RAM (`0 ms` en `.explain()`). |
| **Analítica Integrada** | Aggregation Framework (`$match`, `$group`, `$unwind`, `$lookup`) | Resuelve reportes por distrito, top productos y entregas por repartidor sin motor ETL externo. |
| **Escalabilidad** | Validación `$jsonSchema` evolutiva + soporte nativo de *sharding* | Admite nuevos campos opcionales sin `ALTER TABLE` y escalado horizontal por `cliente_id` o `comercio_id`. |

#### Justificación de Redis (Capa Clave-Valor en Memoria RAM)

| Criterio | Solución en MegaShop | Beneficio Técnico |
| :--- | :--- | :--- |
| **Latencia Sub-ms** | Almacenamiento en memoria RAM (`>66,000 ops/s`) | Responde sesiones, carritos y caché antes de tocar disco, protegiendo a MongoDB en hora punta. |
| **TTL Nativo** | Expiración automática (`EX 3600`, `EX 1800`, `EX 300`, `EX 7200`) | Elimina sesiones, tokens, carritos y caché obsoletos sin *cron jobs* de limpieza. |
| **Atomicidad** | Comandos `INCR`, `HINCRBY`, `ZINCRBY` sobre Event Loop monotarea | Evita condiciones de carrera al actualizar cantidades de carrito, vistas y métricas de repartidores. |
| **Estructuras Dedicadas** | `HASH` (carrito/tracking), `ZSET` (ranking), `LIST` (cola FIFO) | Evita serializar JSON completos por cada cambio y ordena rankings en `O(log N)`. |
| **Durabilidad Híbrida** | AOF (`appendonly yes`) + Snapshots RDB (`BGSAVE`) | Conserva datos críticos ante reinicios del contenedor Docker. |

#### Matriz de Asignación de Cargas por Motor

| Caso de Uso en MegaShop | Frecuencia | Latencia Objetivo | Motor Asignado |
| :--- | :---: | :---: | :--- |
| Catálogo por comercio, categoría o `tags` | Muy alta | Baja | **MongoDB** |
| Historial de pedidos por cliente o rango de fechas | Alta | Baja | **MongoDB** |
| Reportes de ventas por distrito, producto y repartidor | Media / Baja | Media | **MongoDB** *(Aggregation)* |
| Sesión de usuario, token de recuperación y perfil activo | Muy alta | Sub-ms | **Redis** (`STRING` + `TTL`) |
| Carrito de compras y estado en vivo del pedido | Muy alta | Sub-ms | **Redis** (`HASH` + `TTL`) |
| Ranking de repartidores y cola de notificaciones | Alta | Sub-ms | **Redis** (`ZSET` / `LIST`) |
| Caché de comercios por distrito (Cache-Aside) | Muy alta | Sub-ms | **Redis** (`STRING` + `EXPIRE`) |

---

### d. Comparación con una Alternativa Relacional, Destacando Ventajas y Limitaciones

#### Modelo Relacional Equivalente (PostgreSQL / MySQL)

```sql
clientes(id PK, cliente_id UNIQUE, nombre, email, distrito, segmento)
comercios(id PK, nombre, categoria, ruc UNIQUE, distrito)
productos(id PK, comercio_id FK, sku UNIQUE, nombre, precio, stock)
repartidores(id PK, repartidor_id UNIQUE, dni UNIQUE, vehiculo, distrito_base, calificacion_promedio, estado)
pedidos(id PK, numero_orden UNIQUE, cliente_id FK, comercio_id FK, repartidor_id FK, total, estado, fecha_creacion)
pedido_items(id PK, pedido_id FK, producto_id FK, nombre_snapshot, cantidad, precio_unitario, subtotal)
```

#### Cuadro Comparativo Técnico

| Criterio Técnico | Propuesta NoSQL (MongoDB + Redis) | Alternativa Relacional (PostgreSQL / MySQL) |
| :--- | :--- | :--- |
| **Esquema de datos** | Flexible por documento, validado con `$jsonSchema` | Rígido por DDL (`ALTER TABLE` para nuevos atributos) |
| **Lectura de pedido completo** | **1 lectura** al documento autocontenido (`pedidos`) | `JOIN` de 3–4 tablas (`pedidos`, `pedido_items`, `productos`, `comercios`) |
| **Catálogo heterogéneo** | Subdocumento polimórfico `especificaciones` | Columnas nulas dispersas, JSONB o patrón EAV complejo |
| **Integridad referencial** | Aplicativa + validación `$jsonSchema` | `FOREIGN KEY` nativa con restricción automática |
| **Transacciones multi-entidad** | Soportadas (multi-documento), con mayor sobrecarga | ACID nativo maduro y óptimo en una sola instancia |
| **Datos efímeros (TTL)** | **Redis `EXPIRE`/`TTL` nativo** en memoria | Requiere tablas con `expires_at` y *jobs* de borrado |
| **Ranking y contadores en vivo** | **Redis atómico en RAM** (`ZSET`, `HINCRBY`, `INCR`) | `UPDATE` + `ORDER BY` con contención de filas e I/O |
| **Consistencia** | Eventual entre MongoDB y caché Redis (mitigada por TTL) | Fuerte e inmediata dentro de un único RDBMS |
| **Escalabilidad horizontal** | *Sharding* nativo en MongoDB y particionamiento en Redis | Escalamiento vertical simple; *sharding* complejo |
| **Operación y mantenimiento** | Mayor esfuerzo (2 motores, 2 lenguajes, 2 backups) | Menor esfuerzo (1 motor, SQL estándar, amplio soporte BI) |

#### Cuadro de Ventajas, Limitaciones y Mitigaciones

| Aspecto | Ventaja de la Propuesta (MongoDB + Redis) | Limitación y Estrategia de Mitigación |
| :--- | :--- | :--- |
| **Rendimiento en lectura** | Elimina `JOIN`s al consultar pedidos completos y sirve carritos/sesiones en RAM a sub-milisegundo. | **Consistencia eventual en caché:** un cambio en MongoDB puede tardar en reflejarse en Redis; se mitiga con **TTL corto (`300s`)** e invalidación explícita al actualizar. |
| **Integridad de datos** | Valida tipos, enums y formatos (RUC, DNI, emails) con `$jsonSchema` sin rigidez de tablas. | **Sin `FOREIGN KEY` nativa:** la existencia de `cliente_id`/`comercio_id` se valida en la capa aplicativa y antes de persistir órdenes. |
| **Auditoría de pedidos** | El snapshot embebido de `items[]` garantiza inmutabilidad histórica del precio y nombre pagado. | **Duplicación controlada:** exige disciplina para embeber solo datos históricos (precio/nombre) y mantener referenciados los datos mutables (stock). |
| **Operación del clúster** | Escalado independiente de disco (MongoDB) y RAM (Redis) según la demanda del marketplace. | **Complejidad de dos motores:** se estandariza con **Docker Compose**, scripts idempotentes y respaldos dedicados (`mongodump` + RDB/AOF). |

#### Conclusión
Para **MegaShop**, la arquitectura **políglota (MongoDB + Redis)** supera a una alternativa puramente relacional en agilidad para catálogos heterogéneos, lectura de pedidos sin `JOIN`s y latencia sub-milisegundo en carritos, sesiones y rankings. Un RDBMS seguiría siendo preferible únicamente si la prioridad absoluta fuera la contabilidad transaccional multi-tabla estricta por encima de la velocidad de catálogo y concurrencia en memoria.

---

## 📁 Estructura del Repositorio

| Ruta | Motor / Capa | Propósito |
| :--- | :--- | :--- |
| [`docker-compose.yml`](docker-compose.yml) | Docker Compose | Orquesta `mongo-megashop`, `redis-megashop`, `cassandra-megashop` y `neo4j-megashop`. |
| [`02-mongodb/01_init_schema_validation.js`](02-mongodb/01_init_schema_validation.js) | MongoDB 7.0 | Crea/actualiza las 5 colecciones con `$jsonSchema` e índices (incluyendo ESR). |
| [`02-mongodb/02_seed_catalogo_pedidos.js`](02-mongodb/02_seed_catalogo_pedidos.js) | MongoDB 7.0 | Carga datos base (4 comercios, 9 productos, 6 pedidos). |
| [`02-mongodb/03_consultas_crud_avanzadas.js`](02-mongodb/03_consultas_crud_avanzadas.js) | MongoDB 7.0 | Prácticas de CRUD, `$elemMatch` y operadores atómicos. |
| [`02-mongodb/04_benchmark_1m_pedidos.js`](02-mongodb/04_benchmark_1m_pedidos.js) / [`05`](02-mongodb/05_test_benchmark_collscan_vs_ixscan.js) | MongoDB 7.0 | Generador de 1M documentos y comparativa `COLLSCAN` vs `IXSCAN`. |
| [`02-mongodb/06_backup_automatico_megashop.ps1`](02-mongodb/06_backup_automatico_megashop.ps1) / [`07`](02-mongodb/07_restaurar_backup_megashop.ps1) | MongoDB 7.0 | Scripts de respaldo (`mongodump`) y restauración (`mongorestore`) (`.ps1` y `.sh`). |
| [`02-mongodb/08_laboratorio_aggregation_pipelines.js`](02-mongodb/08_laboratorio_aggregation_pipelines.js) | MongoDB 7.0 | Pipelines analíticos multietapa de laboratorio. |
| [`02-mongodb/09_seed_200_registros.js`](02-mongodb/09_seed_200_registros.js) | MongoDB 7.0 | Dataset determinista e idempotente (**285 documentos en 5 colecciones**). |
| [`02-mongodb/10_consultas_evaluacion.js`](02-mongodb/10_consultas_evaluacion.js) | MongoDB 7.0 | Consultas de evaluación + auditoría ESR con `.explain("executionStats")`. |
| [`03-redis/01_sesiones_y_tokens.redis`](03-redis/01_sesiones_y_tokens.redis) | Redis 7.2 | Sesiones JSON, tokens temporales con TTL y contadores atómicos `INCR`. |
| [`03-redis/02_carritos_compra_hashes.redis`](03-redis/02_carritos_compra_hashes.redis) | Redis 7.2 | Carrito de compras mutable en `HASH` con expiración automática. |
| [`03-redis/03_ranking_repartidores_sorted_sets.redis`](03-redis/03_ranking_repartidores_sorted_sets.redis) | Redis 7.2 | Ranking en vivo con `ZSET` y cola FIFO de notificaciones con `LIST`. |
| [`03-redis/04_cache_aside_y_persistencia.redis`](03-redis/04_cache_aside_y_persistencia.redis) | Redis 7.2 | Patrón Cache-Aside (`EXPIRE`/`PERSIST`) y snapshot `BGSAVE` + AOF. |
| [`03-redis/05_estados_pedidos.redis`](03-redis/05_estados_pedidos.redis) | Redis 7.2 | Estados en vivo de pedido (`HASH`), cliente activo (`STRING`) y métricas (`HINCRBY`). |
| [`04-cassandra/`](04-cassandra/01_init_keyspace_tables.cql) y [`05-neo4j/`](05-neo4j/01_init_nodos_relaciones.cypher) | Bloque 2 | Scripts de telemetría CQL (Cassandra) y grafos Cypher (Neo4j). |
| [`README2.MD`](README2.MD) | Documentación | Guion detallado de laboratorio y evidencias extendidas. |

---

## 🛠️ Solución de Problemas Frecuentes

| Síntoma | Causa | Solución |
| :--- | :--- | :--- |
| `failed to connect to the docker API` | Docker Desktop no está iniciado | Abrir Docker Desktop y esperar a que el motor quede en estado *Running*. |
| `Document failed validation` al insertar en MongoDB | Algún campo incumple las reglas `$jsonSchema` | Ejecutar `01_init_schema_validation.js` y respetar tipos (`NumberInt` en `stock`/`cantidad`, formatos de `ruc`, `dni`, `CLI-`, `REP-`). |
| `NOAUTH Authentication required` en Redis | Faltó la contraseña en `redis-cli` | Pasar `-a redis2026` (y opcionalmente `--no-auth-warning`). |
| `gzip: invalid header` al restaurar backup en Windows | PowerShell alteró el flujo binario con redirección `<` | Usar [`02-mongodb/07_restaurar_backup_megashop.ps1`](02-mongodb/07_restaurar_backup_megashop.ps1) que copia el archivo con `docker cp`. |
