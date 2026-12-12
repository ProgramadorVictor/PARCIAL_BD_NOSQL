# 🎮 Proyecto MegaShop Gaming — Grupo 06 (MongoDB + Redis)

## 📋 Datos Generales del Proyecto

| Campo                   | Detalle                                                                                                        |
| :---------------------- | :------------------------------------------------------------------------------------------------------------- |
| **Grupo**               | **Grupo 06**                                                                                                   |
| **Proyecto**            | MegaShop Gaming — Tienda Especializada en Hardware PC, Periféricos, Monitores y Consolas                       |
| **Evaluación**          | Evaluación Parcial — Bases de Datos no Relacionales                                                            |
| **Institución / Ciclo** | Escuela de Tecnología — Zegel \| 5to Ciclo \| Ciclo 2026-II                                                    |
| **Docente Titular**     | Ing. Félix Rafael Contreras Martínez                                                                           |
| **Stack Tecnológico**   | MongoDB 7.0 (Documental) + Redis 7.2 Stack (Clave-Valor en Memoria RAM) + Docker Compose                       |
| **Base de Datos**       | `megashop_gaming_db`                                                                                           |
| **Repositorio GitHub**  | [https://github.com/ProgramadorVictor/PARCIAL_BD_NOSQL](https://github.com/ProgramadorVictor/PARCIAL_BD_NOSQL) |
| **Video del Proyecto**  | [https://youtu.be/sYzWsl8UtCY](https://youtu.be/sYzWsl8UtCY)                                                   |

## 👥 Integrantes — Grupo 06

|  N.°  | Apellidos y Nombres             |
| :---: | :------------------------------ |
| **1** | Arista Babilonia, Diego Enrique |
| **2** | Collao Taboada, Zair Moises     |
| **3** | Aiquipa Ccaccya, Cristian       |
| **4** | Ibarra Llanos, Victor Hugo      |

---

## 🎥 Video del Proyecto

Presentación y demostración en vivo de **MegaShop Gaming (Grupo 06)** con MongoDB 7.0, Redis 7.2 y Docker:

* **Ver video en YouTube:** [https://youtu.be/sYzWsl8UtCY](https://youtu.be/sYzWsl8UtCY)

---

## 🎯 Descripción del Proyecto y Caso de Negocio (MegaShop Gaming)

**MegaShop Gaming** es una plataforma de comercio electrónico y despacho especializado en **tecnología gamer** en Lima Metropolitana. Opera con **6 sucursales especializadas** (Compuplaza, Miraflores Arena, Jockey Zone, San Isidro Pro, San Borja Hub y La Molina Tech) y comercializa **5 líneas de productos con atributos técnicos completamente distintos**:

1. **GPU y Hardware PC (`GPU_HARDWARE`):** tarjetas de video, procesadores, SSD NVMe, memorias RAM DDR5 y fuentes ATX 3.0.
2. **Periféricos (`PERIFERICOS`):** teclados mecánicos, mouse esports inalámbricos, headsets 7.1, micrófonos y gamepads.
3. **Monitores (`MONITORES`):** pantallas IPS, OLED y ultrawide curvas de alta tasa de refresco (165Hz–240Hz).
4. **Consolas (`CONSOLAS`):** PS5 Slim, Xbox Series X, Nintendo Switch OLED, consolas portátiles PC y volantes sim-racing.
5. **Sillas y Setup (`SILLAS_SETUP`):** sillas ergonómicas, escritorios motorizados, paneles acústicos y protección eléctrica UPS.

Debido a la **heterogeneidad técnica del catálogo**, al requerimiento de **conservar precios históricos inmutables por pedido** y a los **picos de tráfico durante lanzamientos y Flash Sales de GPUs**, el sistema implementa **persistencia políglota** separando el núcleo transaccional/analítico (**MongoDB 7.0**) de las operaciones efímeras y atómicas de baja latencia (**Redis 7.2**).

---

## 🏛️ Arquitectura y Distribución del Dataset (285 Documentos BSON + 7 Patrones Clave-Valor)

La plataforma gestiona **285 documentos BSON persistentes en MongoDB** distribuidos en 5 colecciones y **7 patrones clave-valor en Redis** (10 entradas activas de prueba), cada uno con una justificación técnica específica:

| Motor NoSQL | Colección / Patrón de Clave    |      Tipo       |   Registros    | Descripción Técnica y Justificación del Uso                                                                                                       |
| :---------- | :----------------------------- | :-------------: | :------------: | :------------------------------------------------------------------------------------------------------------------------------------------------ |
| **MongoDB** | `clientes`                     |     `BSON`      |     **35**     | Datos maestros de gamers (`CLI-G001` a `CLI-G035`) con `nivel_gamer` (`CASUAL`, `ENTHUSIAST`, `PRO_VIP`), `plataforma_preferida` y distrito.      |
| **MongoDB** | `tiendas`                      |     `BSON`      |     **6**      | Sucursales especializadas (`TDA-001` a `TDA-006`) con `especialidad`, `ruc` único y subdocumento embebido `ubicacion`.                            |
| **MongoDB** | `productos`                    |     `BSON`      |     **30**     | Catálogo polimórfico (6 por categoría) con `sku` único, `marca`, `stock` e índice multikey `tags`, más objeto variable `especificaciones`.        |
| **MongoDB** | `repartidores`                 |     `BSON`      |     **14**     | Flota certificada para transporte de hardware frágil (`REP-G01` a `REP-G14`) con `vehiculo` (`AUTO_ASEGURADO`, `FURGONETA`, `MOTO_COFRE`).        |
| **MongoDB** | `pedidos`                      |     `BSON`      |    **200**     | Modelo híbrido (`ORD-G2026-0001` a `0200`): referencias (`cliente_id`, `tienda_id`, `repartidor_id`) + snapshot embebido `items[]` e índices ESR. |
| **Redis**   | `session:gamer:CLI-*`          | `STRING (JSON)` | **1** _(demo)_ | Sesión del cliente autenticado en RAM; se elige Redis por su **TTL nativo (`3600s`)** que evita consultas repetitivas a disco.                    |
| **Redis**   | `token:checkout:CLI-*`         |    `STRING`     | **1** _(demo)_ | Token temporal de confirmación de compra; usa Redis por **expiración exacta (`600s`)** sin jobs de limpieza en MongoDB.                           |
| **Redis**   | `cart:gamer:CLI-*`             |     `HASH`      | **1** _(demo)_ | Carrito de armado PC por SKU; usa `HASH` en Redis porque `HINCRBY`/`HDEL` modifican un componente en sub-ms sin reescribir documentos.            |
| **Redis**   | `pedido:tracking:ORD-*`        |     `HASH`      | **1** _(demo)_ | Estado en vivo del despacho (`EN_CAMINO` → `ENTREGADO`); usa Redis por alta frecuencia de polling y **TTL de `7200s`**.                           |
| **Redis**   | `stock:flash:SKU-*`            | `STRING (INT)`  | **1** _(demo)_ | Contador atómico para Flash Sales de GPUs; usa `DECR` en Redis para **evitar sobreventa por concurrencia** sin bloqueos de disco.                 |
| **Redis**   | `cache:gaming:top_gpus`        | `STRING (JSON)` | **1** _(demo)_ | Caché Cache-Aside de las GPUs más vistas; descarga lecturas repetitivas de MongoDB con **TTL de `300s`** y respaldo RDB.                          |
| **Redis**   | `ranking:gaming:productos`     |     `ZSET`      | **4** _(SKUs)_ | Top de productos gaming más buscados; usa Sorted Set por ordenamiento automático por score en `O(log N)` (`ZINCRBY`, `ZREVRANGE`).                |
| **Total**   | **5 colecciones + 7 patrones** | **BSON / RAM**  |  **285 + 10**  | **285 documentos BSON en MongoDB** (supera el mínimo de 200) y **10 entradas activas en memoria en Redis**.                                       |

### 📊 Distribución de los 200 Pedidos del Dataset

Las órdenes generadas de forma determinista abarcan del `2026-08-01` al `2026-11-08` en 8 distritos de Lima Metropolitana, cubriendo todo el ciclo de vida comercial y distintos medios de pago digitales y bancarios:

| Estado del Pedido | Cantidad | Porcentaje |
| :---------------- | :------: | :--------: |
| `ENTREGADO`       |  **80**  |   40.0%    |
| `PENDIENTE`       |  **25**  |   12.5%    |
| `CONFIRMADO`      |  **25**  |   12.5%    |
| `EN_PREPARACION`  |  **25**  |   12.5%    |
| `EN_CAMINO`       |  **25**  |   12.5%    |
| `CANCELADO`       |  **20**  |   10.0%    |
| **Total**         | **200**  |  **100%**  |

| Distrito de Entrega | San Isidro | Jesus Maria | Miraflores | Barranco | La Molina | Lince | Surco | San Borja | **Total** |
| :------------------ | :--------: | :---------: | :--------: | :------: | :-------: | :---: | :---: | :-------: | :-------: |
| **Pedidos**         |     32     |     27      |     27     |    26    |    25     |  24   |  21   |    18     |  **200**  |

---

## 🚀 Guía de Inicio Rápido y Ejecución (Docker, MongoDB y Redis)

### Conectividad, Puertos y Credenciales

| Motor NoSQL         | Contenedor       | Puerto(s) Host | Credenciales / Base de Datos                                     | Herramienta GUI / CLI                                                              |
| :------------------ | :--------------- | :------------: | :--------------------------------------------------------------- | :--------------------------------------------------------------------------------- |
| **MongoDB 7.0**     | `mongo-megashop` |    `27017`     | Usuario: `admin` / Clave: `zegel2026` / DB: `megashop_gaming_db` | `mongosh` / Compass: `mongodb://admin:zegel2026@localhost:27017/?authSource=admin` |
| **Redis 7.2 Stack** | `redis-megashop` | `6379`, `8001` | Clave: `redis2026` _(sin usuario)_                               | `redis-cli` / Redis Insight: [http://localhost:8001](http://localhost:8001)        |

---

### Paso 1 — Clonar el repositorio y levantar Docker

Clonar el repositorio oficial del Grupo 06 desde GitHub:

```powershell
git clone https://github.com/ProgramadorVictor/PARCIAL_BD_NOSQL.git
```

Ingresar a la carpeta del proyecto:

```powershell
cd PARCIAL_BD_NOSQL
```

Levantar los contenedores de MongoDB 7.0 y Redis 7.2 en segundo plano:

```powershell
docker compose up -d
```

Verificar que ambos contenedores estén en estado `Up`:

```powershell
docker compose ps
```

---

### Paso 2 — Inicializar MongoDB, cargar los 285 documentos y ejecutar consultas

Crear las 5 colecciones con validación estricta `$jsonSchema` e índices (incluyendo regla ESR):

```powershell
docker exec -i mongo-megashop mongosh -u admin -p zegel2026 --authenticationDatabase admin --quiet --file /scripts/mongodb/01_init_schema.js
```

Cargar los 285 documentos BSON deterministas de MegaShop Gaming (35 clientes, 6 tiendas, 30 productos, 14 repartidores, 200 pedidos):

```powershell
docker exec -i mongo-megashop mongosh -u admin -p zegel2026 --authenticationDatabase admin --quiet --file /scripts/mongodb/02_seed_gaming_dataset.js
```

Ejecutar las 8 consultas por caso de uso y la auditoría de rendimiento ESR con `.explain("executionStats")`:

```powershell
docker exec -i mongo-megashop mongosh -u admin -p zegel2026 --authenticationDatabase admin --quiet --file /scripts/mongodb/03_consultas_evaluacion.js
```

Comprobar el conteo exacto de documentos cargados por colección:

```powershell
docker exec mongo-megashop mongosh -u admin -p zegel2026 --authenticationDatabase admin --quiet --eval "const d=db.getSiblingDB('megashop_gaming_db'); ['clientes','tiendas','productos','repartidores','pedidos'].forEach(c=>print(c+': '+d.getCollection(c).countDocuments()))"
```

---

### Paso 3 — Ejecutar los 4 scripts de Redis (PowerShell)

Ejecutar el script de sesiones de usuario gamer y tokens temporales de checkout con TTL:

```powershell
Get-Content -Raw .\redis\01_sesiones_y_tokens.redis | docker exec -i redis-megashop redis-cli -a redis2026 --no-auth-warning
```

Ejecutar el script de carrito de armado PC con estructura `HASH`, `HINCRBY`, `HDEL` y expiración de 30 minutos:

```powershell
Get-Content -Raw .\redis\02_carrito_gaming.redis | docker exec -i redis-megashop redis-cli -a redis2026 --no-auth-warning
```

Ejecutar el script de tracking en vivo de pedidos (`HASH`), reserva atómica de stock en Flash Sale (`DECR`) y limpieza con `DEL`:

```powershell
Get-Content -Raw .\redis\03_tracking_pedidos_y_stock.redis | docker exec -i redis-megashop redis-cli -a redis2026 --no-auth-warning
```

Ejecutar el script de caché Cache-Aside de GPUs (`EXPIRE`/`PERSIST`/`BGSAVE`) y ranking en vivo con `ZSET`:

```powershell
Get-Content -Raw .\redis\04_cache_catalogo_y_ranking.redis | docker exec -i redis-megashop redis-cli -a redis2026 --no-auth-warning
```

---

### Paso 4 — Acceso interactivo opcional a las consolas y GUI

Abrir la consola interactiva `mongosh` directamente sobre `megashop_gaming_db`:

```powershell
docker exec -it mongo-megashop mongosh -u admin -p zegel2026 --authenticationDatabase admin megashop_gaming_db
```

Abrir la consola interactiva `redis-cli` autenticada:

```powershell
docker exec -it redis-megashop redis-cli -a redis2026
```

> Para explorar las claves y TTL de forma visual en **Redis Insight**, abre [http://localhost:8001](http://localhost:8001), deja **Username vacío** e ingresa la contraseña `redis2026`.

---

## 📘 Documentación Técnica del Proyecto

### a. Esquema de Datos Diseñado en MongoDB (Documentos BSON) y Redis (Clave-Valor)

#### Cuadro Resumen de Colecciones BSON (`megashop_gaming_db`)

Todas las colecciones están protegidas con validación estricta (`validationLevel: "strict"`, `validationAction: "error"`) en [`mongodb/01_init_schema.js`](mongodb/01_init_schema.js):

| Colección      |  Docs   | Validación `$jsonSchema` (Campos Clave)                                                                                                                 | Índices Definidos                                                                                                                                                                                                                                                                             |
| :------------- | :-----: | :------------------------------------------------------------------------------------------------------------------------------------------------------ | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `clientes`     | **35**  | `cliente_id` (`^CLI-G[0-9]{3,}$`), `nombre`, `email`, `distrito`, `nivel_gamer` (`CASUAL`/`ENTHUSIAST`/`PRO_VIP`), `plataforma_preferida`               | `cliente_id` (único), `{ distrito: 1, nivel_gamer: 1 }`                                                                                                                                                                                                                                       |
| `tiendas`      |  **6**  | `tienda_id` (`^TDA-[0-9]{3,}$`), `nombre`, `especialidad`, `ruc` (11 dígitos), `ubicacion` (`distrito`, `ciudad`, `direccion`, `coordenadas`)           | `tienda_id` (único), `ruc` (único), `{ especialidad: 1, activo: 1 }`                                                                                                                                                                                                                          |
| `productos`    | **30**  | `tienda_id` (`objectId`), `sku`, `nombre`, `marca`, `categoria` (5 rubros gaming), `precio >= 0`, `stock` (`int >= 0`), `especificaciones`, `tags[]`    | `sku` (único), `{ categoria: 1, precio: 1 }`, `{ stock: 1 }`, `{ tags: 1 }` (multikey)                                                                                                                                                                                                        |
| `repartidores` | **14**  | `repartidor_id` (`^REP-G[0-9]{2,}$`), `dni` (8 dígitos), `vehiculo` (`AUTO_ASEGURADO`/`FURGONETA`/`MOTO_COFRE`), `certificado_fragil`, `estado`         | `repartidor_id` (único), `dni` (único), `{ distrito_base: 1, estado: 1, calificacion_promedio: -1 }`                                                                                                                                                                                          |
| `pedidos`      | **200** | `numero_orden`, `cliente_id`, `tienda_id`, `direccion_entrega`, `items[]` (`minItems: 1`), `total >= 0`, `estado` (6 estados), `metodo_pago` (4 medios) | `numero_orden` (único), `{ cliente_id: 1, fecha_creacion: -1 }`, `{ estado: 1, fecha_creacion: -1, total: 1 }` (**ESR**), `{ "direccion_entrega.distrito": 1, fecha_creacion: -1, total: 1 }` (**ESR**), `{ metodo_pago: 1, fecha_creacion: -1 }`, `{ repartidor_id: 1, fecha_creacion: -1 }` |

#### Decisión de Modelado: Embebido vs. Referenciado

| Estrategia               | Campos / Relaciones                                                                                              | Justificación Técnica                                                                                                                                                                                                             |
| :----------------------- | :--------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Documentos Embebidos** | `pedidos.items[]`, `pedidos.direccion_entrega`, `tiendas.ubicacion`, `productos.especificaciones`                | Se recuperan siempre junto al documento padre en **una sola lectura**. En `pedidos.items[]` actúan como **snapshot histórico inmutable** (preservan nombre y precio del día de compra) y el número de ítems es acotado (< 16 MB). |
| **Referencias**          | `pedidos.cliente_id`, `pedidos.tienda_id`, `pedidos.repartidor_id`, `productos.tienda_id`, `items[].producto_id` | Entidades compartidas que cambian de forma independiente (stock, precios, estado del repartidor). Se cruzan con `$lookup` únicamente en reportes analíticos.                                                                      |

#### Ejemplos de Documentos BSON por Colección

```javascript
// 1. clientes
{
  "_id": ObjectId("..."),
  "cliente_id": "CLI-G007",
  "nombre": "Pedro Vargas",
  "email": "pedro.vargas7@megashopgaming.pe",
  "telefono": "981001446",
  "distrito": "Jesus Maria",
  "nivel_gamer": "ENTHUSIAST",
  "plataforma_preferida": "XBOX",
  "fecha_registro": ISODate("2026-01-25T00:00:00Z"),
  "activo": true
}

// 2. tiendas
{
  "_id": ObjectId("..."),
  "tienda_id": "TDA-001",
  "nombre": "MegaShop Gaming Compuplaza",
  "especialidad": "Hardware PC",
  "ruc": "20601112201",
  "ubicacion": {
    "distrito": "Lince",
    "ciudad": "Lima",
    "direccion": "Av. Garcilaso de la Vega 1250",
    "coordenadas": [-12.0568, -77.0372]
  },
  "horario": "10:00 - 21:00",
  "activo": true
}

// 3. productos (ejemplo polimórfico: GPU vs Monitor)
{
  "_id": ObjectId("..."),
  "tienda_id": ObjectId("..."),
  "sku": "SKU-GPU-001",
  "nombre": "Tarjeta de Video RTX 4070 Super 12GB",
  "marca": "NVIDIA ASUS",
  "categoria": "GPU_HARDWARE",
  "precio": 2899.00,
  "stock": NumberInt(8),
  "especificaciones": { "vram_gb": 12, "arquitectura": "Ada Lovelace", "consumo_w": 220, "dlss": "3.5" },
  "tags": ["gpu", "rtx", "ray-tracing", "pc-master"]
}

// 4. repartidores (flota certificada)
{
  "_id": ObjectId("..."),
  "repartidor_id": "REP-G03",
  "nombre": "Luis Rodriguez",
  "dni": "74451892",
  "telefono": "987111003",
  "vehiculo": "AUTO_ASEGURADO",
  "distrito_base": "Surco",
  "calificacion_promedio": 4.92,
  "estado": "EN_RUTA",
  "certificado_fragil": true,
  "fecha_ingreso": ISODate("2026-01-20T00:00:00Z")
}

// 5. pedidos (híbrido: referencias + snapshot embebido)
{
  "_id": ObjectId("..."),
  "numero_orden": "ORD-G2026-0179",
  "cliente_id": "CLI-G007",
  "tienda_id": ObjectId("..."),
  "repartidor_id": "REP-G01",
  "direccion_entrega": { "distrito": "Jesus Maria", "ciudad": "Lima", "direccion": "Av. Gamer Setup 1010" },
  "items": [
    { "producto_id": ObjectId("..."), "sku": "SKU-CON-004", "nombre": "Consola Portatil PC Ryzen Z1 Extreme", "categoria": "CONSOLAS", "cantidad": NumberInt(1), "precio_unitario": 2998.00, "subtotal": 2998.00 }
  ],
  "total": 2998.00,
  "estado": "EN_CAMINO",
  "metodo_pago": "TARJETA_CREDITO",
  "fecha_creacion": ISODate("2026-10-29T12:00:00Z")
}
```

#### Cuadro de Estructuras en Redis y Justificación Específica

| Patrón de Clave            | Estructura      |   TTL   | Comandos                             | ¿Por qué en Redis y no en MongoDB?                                                                          |
| :------------------------- | :-------------- | :-----: | :----------------------------------- | :---------------------------------------------------------------------------------------------------------- |
| `session:gamer:{id}`       | `STRING` (JSON) | `3600s` | `SET ... EX`, `GET`, `TTL`           | Expiración automática sin procesos de limpieza; evita lecturas de autenticación en disco en cada petición.  |
| `token:checkout:{id}`      | `STRING`        | `600s`  | `SET ... EX`, `GET`, `TTL`           | Token efímero de 10 minutos para confirmar pago; no merece persistencia histórica en MongoDB.               |
| `cart:gamer:{id}`          | `HASH`          | `1800s` | `HSET`, `HINCRBY`, `HDEL`, `HGETALL` | Permite sumar/quitar piezas de un armado PC (`SKU`) en sub-ms con `HINCRBY` y caduca solo si se abandona.   |
| `pedido:tracking:{orden}`  | `HASH`          | `7200s` | `HSET`, `HGETALL`, `EXPIRE`, `DEL`   | Absorbe el polling constante de la pantalla "Sigue tu envío" en RAM sin sobrecargar la colección `pedidos`. |
| `stock:flash:{sku}`        | `STRING` (int)  | `3600s` | `SET ... EX`, `DECR`, `GET`          | Descuenta unidades de GPUs en oferta con atomicidad monotarea (`DECR`), previniendo sobreventa concurrente. |
| `cache:gaming:top_gpus`    | `STRING` (JSON) | `300s`  | `SET ... EX`, `PERSIST`, `BGSAVE`    | Patrón Cache-Aside: sirve el catálogo estrella desde RAM durante 5 minutos reduciendo carga sobre MongoDB.  |
| `ranking:gaming:productos` | `ZSET`          |    —    | `ZADD`, `ZINCRBY`, `ZREVRANGE`       | Mantiene ordenado el Top de búsquedas en `O(log N)` sin ejecutar `aggregate + $sort` repetidamente.         |

---

### b. Consultas Implementadas por Caso de Uso con Resultados y Evidencias Visuales

#### Cuadro Resumen de Casos de Uso Verificados

| Caso de Uso                                         |    Motor    | Operación / Índice                                             | Resultado Real Verificado                                                       |
| :-------------------------------------------------- | :---------: | :------------------------------------------------------------- | :------------------------------------------------------------------------------ |
| **1. Historial del cliente** (`CLI-G007`)           | **MongoDB** | `find` + `sort` (`cliente_id_1_fecha_creacion_-1`)             | 8 pedidos encontrados; top 5 recientes ordenados por fecha.                     |
| **2. Órdenes entregadas por fecha y pago**          | **MongoDB** | `find` rango sep-2026 + `$in` (`YAPE_PLIN`, `TARJETA_CREDITO`) | 9 pedidos entregados en septiembre con esos medios de pago.                     |
| **3. Alerta de stock crítico (`< 15`)**             | **MongoDB** | `find` (`categoria` + `stock < 15`, índice `stock_1`)          | 7 productos críticos detectados (desde `SKU-MON-004` con `stock=5`).            |
| **4. Compras de componentes caros (`$elemMatch`)**  | **MongoDB** | `find` (`precio_unitario >= 1000` y `cantidad >= 2`)           | 99 pedidos coinciden; top 5 liderado por `ORD-G2026-0079` (`S/ 18,293.00`).     |
| **5. Facturación por distrito**                     | **MongoDB** | `aggregate` (`$match` + `$group` + `$sort`)                    | 8 distritos ordenados; La Molina lidera con `S/ 117,529.00`.                    |
| **6. Pipelines cruzados (`$unwind` + `$lookup`)**   | **MongoDB** | `pedidos` × `tiendas` y `pedidos` × `repartidores`             | Top 5 productos por ingresos y Top 5 repartidores certificados.                 |
| **7. Updates atómicos y eliminación segura**        | **MongoDB** | `findOneAndUpdate`, `$addToSet`, `$inc`, `deleteOne`           | `ORD-G2026-0081 -> CONFIRMADO`; tag y stock revertido; `deletedCount=1`.        |
| **8. Auditoría ESR (`.explain("executionStats")`)** | **MongoDB** | `{ estado: "ENTREGADO", total: { $gte: 1500 } }`               | `IXSCAN` (`estado_1_fecha_creacion_-1_total_1`), 10 docs, `0 ms`, sin `SORT`.   |
| **9. Flujos en memoria RAM**                        |  **Redis**  | Scripts `01` a `04` (`STRING`, `HASH`, `DECR`, `ZSET`)         | TTLs activos (`3600`, `600`, `1800`, `7200`, `300`), `DECR` 8→6 y Top 3 `ZSET`. |

#### 1) Evidencia 01 — Inicialización de Esquemas y Carga de 285 Documentos en MongoDB

![Evidencia 01 MongoDB Dataset 285](docs/evidencias/01_mongodb_dataset_285.png)

#### 2) Casos de Uso 1 al 5 en MongoDB ([`mongodb/03_consultas_evaluacion.js`](mongodb/03_consultas_evaluacion.js))

```javascript
// Caso 1: Historial del cliente CLI-G007
db.pedidos
  .find(
    { cliente_id: "CLI-G007" },
    {
      _id: 0,
      numero_orden: 1,
      estado: 1,
      metodo_pago: 1,
      total: 1,
      fecha_creacion: 1,
    },
  )
  .sort({ fecha_creacion: -1 })
  .limit(5);

// Caso 2: Pedidos ENTREGADOS en sep-2026 pagados con YAPE_PLIN o TARJETA_CREDITO
db.pedidos
  .find({
    estado: "ENTREGADO",
    metodo_pago: { $in: ["YAPE_PLIN", "TARJETA_CREDITO"] },
    fecha_creacion: {
      $gte: new Date("2026-09-01T00:00:00Z"),
      $lt: new Date("2026-10-01T00:00:00Z"),
    },
  })
  .sort({ fecha_creacion: 1 })
  .limit(5);

// Caso 3: Alerta de inventario crítico (< 15 unidades en GPU_HARDWARE y MONITORES)
db.productos
  .find(
    { categoria: { $in: ["GPU_HARDWARE", "MONITORES"] }, stock: { $lt: 15 } },
    { _id: 0, sku: 1, nombre: 1, categoria: 1, stock: 1, precio: 1 },
  )
  .sort({ stock: 1 });

// Caso 4: Filtro compuesto en array con $elemMatch
db.pedidos
  .find({
    items: {
      $elemMatch: { precio_unitario: { $gte: 1000 }, cantidad: { $gte: 2 } },
    },
  })
  .sort({ total: -1 })
  .limit(5);

// Caso 5: Facturación total y ticket promedio por distrito (excluye CANCELADO)
db.pedidos.aggregate([
  { $match: { estado: { $ne: "CANCELADO" } } },
  {
    $group: {
      _id: "$direccion_entrega.distrito",
      pedidos: { $sum: 1 },
      facturado: { $sum: "$total" },
      ticket_promedio: { $avg: "$total" },
    },
  },
  { $sort: { facturado: -1 } },
]);
```

**Tabla de resultado real del Caso 5 (Facturación por distrito):**

| Distrito    | Pedidos |   Facturado   | Ticket Promedio |
| :---------- | :-----: | :-----------: | :-------------: |
| La Molina   |   23    | S/ 117,529.00 |   S/ 5,109.96   |
| Miraflores  |   24    | S/ 116,304.00 |   S/ 4,846.00   |
| San Isidro  |   29    | S/ 111,257.00 |   S/ 3,836.45   |
| Barranco    |   23    | S/ 103,634.00 |   S/ 4,505.83   |
| Jesus Maria |   22    | S/ 92,324.00  |   S/ 4,196.55   |
| Lince       |   22    | S/ 81,084.00  |   S/ 3,685.64   |
| Surco       |   20    | S/ 73,163.00  |   S/ 3,658.15   |
| San Borja   |   17    | S/ 69,666.00  |   S/ 4,098.00   |

![Evidencia 02 Consultas de Negocio MongoDB](docs/evidencias/02_mongodb_consultas_negocio.png)

#### 3) Casos de Uso 6, 7 y Auditoría ESR (`.explain("executionStats")`)

```javascript
// Caso 6b: Top 5 repartidores certificados por entregas completadas ($lookup con repartidores)
db.pedidos.aggregate([
  { $match: { estado: "ENTREGADO", repartidor_id: { $exists: true } } },
  {
    $lookup: {
      from: "repartidores",
      localField: "repartidor_id",
      foreignField: "repartidor_id",
      as: "rep_info",
    },
  },
  { $unwind: "$rep_info" },
  {
    $group: {
      _id: "$repartidor_id",
      nombre: { $first: "$rep_info.nombre" },
      vehiculo: { $first: "$rep_info.vehiculo" },
      entregas: { $sum: 1 },
      monto_entregado: { $sum: "$total" },
    },
  },
  { $sort: { entregas: -1, monto_entregado: -1 } },
  { $limit: 5 },
]);

// Caso 8: Auditoría ESR con .explain("executionStats")
db.pedidos
  .find(
    { estado: "ENTREGADO", total: { $gte: 1500 } },
    { _id: 0, numero_orden: 1, estado: 1, total: 1, fecha_creacion: 1 },
  )
  .sort({ fecha_creacion: -1 })
  .limit(10)
  .explain("executionStats");
```

![Evidencia 03 Pipelines lookup y Explain ESR](docs/evidencias/03_mongodb_lookup_y_explain_esr.png)

#### 4) Operaciones en Vivo en Redis (`redis/01` a `04`)

![Evidencia 04 Operaciones Redis en Vivo](docs/evidencias/04_redis_operaciones_vivo.png)

---

### c. Justificación Técnica del Modelo Elegido en Función de MegaShop Gaming

#### Justificación de MongoDB (Capa Documental Persistente)

| Criterio                 | Aplicación en MegaShop Gaming                     | Beneficio Técnico                                                                                                                                         |
| :----------------------- | :------------------------------------------------ | :-------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Esquema Polimórfico**  | Objeto `especificaciones` variable en `productos` | Un GPU (`vram_gb`, `consumo_w`), un monitor (`tasa_refresco_hz`, `panel`) y una silla (`peso_max_kg`) conviven sin columnas nulas ni tablas EAV.          |
| **Snapshot Inmutable**   | Array `items[]` embebido dentro de `pedidos`      | El comprobante guarda el precio y SKU exactos al momento de compra en **1 lectura sin `JOIN`**, incluso si el hardware cambia de precio al día siguiente. |
| **Regla ESR en Índices** | `{ estado: 1, fecha_creacion: -1, total: 1 }`     | El motor resuelve filtros + ordenamiento descendente en B-Tree sin usar `SORT` en memoria RAM (`0 ms` verificados en `.explain()`).                       |
| **Analítica Integrada**  | `$unwind` + `$lookup` + `$group`                  | Calcula ingresos por tienda, stock crítico y entregas por repartidor certificado sin mover datos a otro motor ETL.                                        |

#### Justificación de Redis (Capa Clave-Valor en Memoria RAM)

| Criterio                    | Aplicación en MegaShop Gaming                                               | Beneficio Técnico                                                                                                                  |
| :-------------------------- | :-------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------- |
| **Control de Concurrencia** | `DECR stock:flash:SKU-GPU-001`                                              | En lanzamientos de GPUs con pocas unidades (`stock = 8`), la atomicidad monotarea de Redis impide sobreventa sin bloqueos pesados. |
| **Mutación Parcial**        | `HSET` / `HINCRBY` / `HDEL` en `cart:gamer:*`                               | Al armar una PC pieza por pieza, cada cambio actualiza solo el SKU modificado en microsegundos.                                    |
| **Expiración Automática**   | `EX 3600` (sesión), `EX 600` (token), `EX 1800` (carrito), `EX 300` (caché) | Depura datos efímeros automáticamente en RAM sin programar tareas de mantenimiento en disco.                                       |
| **Rankings en Tiempo Real** | `ZADD` / `ZINCRBY` / `ZREVRANGE` en `ranking:gaming:productos`              | Calcula los productos más buscados en `O(log N)` evitando consultas `aggregate` constantes sobre MongoDB.                          |

---

### d. Comparación con una Alternativa Relacional, Destacando Ventajas y Limitaciones

#### Diagrama Entidad-Relación (Alternativa Relacional Equivalente)

```mermaid
erDiagram
    CLIENTES ||--o{ PEDIDOS : realiza
    TIENDAS ||--o{ PRODUCTOS : ofrece
    TIENDAS ||--o{ PEDIDOS : atiende
    REPARTIDORES ||--o{ PEDIDOS : entrega
    PEDIDOS ||--|{ PEDIDO_ITEMS : contiene
    PRODUCTOS ||--o{ PEDIDO_ITEMS : referencia

    CLIENTES {
        int id PK
        string cliente_id UK
        string nombre
        string email
        string distrito
        string nivel_gamer
        string plataforma_preferida
    }
    TIENDAS {
        int id PK
        string tienda_id UK
        string nombre
        string especialidad
        string ruc UK
        string distrito
    }
    PRODUCTOS {
        int id PK
        int tienda_id FK
        string sku UK
        string nombre
        string marca
        string categoria
        decimal precio
        int stock
    }
    REPARTIDORES {
        int id PK
        string repartidor_id UK
        string dni UK
        string vehiculo
        string distrito_base
        boolean certificado_fragil
    }
    PEDIDOS {
        int id PK
        string numero_orden UK
        int cliente_id FK
        int tienda_id FK
        int repartidor_id FK
        decimal total
        string estado
        string metodo_pago
        datetime fecha_creacion
    }
    PEDIDO_ITEMS {
        int id PK
        int pedido_id FK
        int producto_id FK
        int cantidad
        decimal precio_unitario
        decimal subtotal
    }
```

#### Cuadro Comparativo Técnico

| Criterio Técnico                 | Propuesta NoSQL (MongoDB + Redis)                             | Alternativa Relacional (PostgreSQL / MySQL)                                        |
| :------------------------------- | :------------------------------------------------------------ | :--------------------------------------------------------------------------------- |
| **Esquema de catálogo**          | Polimórfico en `especificaciones`, validado con `$jsonSchema` | Rígido por DDL; atributos variables obligan a columnas nulas, EAV o JSONB          |
| **Lectura de pedido completo**   | **1 lectura** al documento `pedidos` con `items[]` embebido   | `JOIN` de 3–4 tablas (`pedidos`, `pedido_items`, `productos`, `tiendas`)           |
| **Integridad referencial**       | Aplicativa + validación `$jsonSchema`                         | `FOREIGN KEY` nativa con restricción estricta en motor                             |
| **Transacciones multi-tabla**    | Soportadas (multi-documento), con mayor costo operativo       | ACID nativo maduro y óptimo en una sola instancia                                  |
| **Flash Sales y carritos (RAM)** | **Redis atómico (`DECR`, `HASH`, `TTL`)** en sub-milisegundo  | Bloqueos de fila (`SELECT ... FOR UPDATE`), contención en disco y jobs de limpieza |
| **Rankings en vivo**             | **Redis `ZSET`** ordenado en `O(log N)`                       | `GROUP BY` + `ORDER BY` repetitivo sobre disco/caché                               |
| **Consistencia**                 | Eventual entre MongoDB y caché Redis (controlada por TTL)     | Fuerte e inmediata dentro de un único motor SQL                                    |
| **Escalabilidad horizontal**     | _Sharding_ nativo en MongoDB y particionamiento en Redis      | Escalamiento vertical simple; _sharding_ horizontal complejo                       |

#### Cuadro de Ventajas, Limitaciones y Mitigaciones

| Aspecto                      | Ventaja de la Propuesta (MongoDB + Redis)                                                    | Limitación y Estrategia de Mitigación                                                                                                                  |
| :--------------------------- | :------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Agilidad de catálogo**     | Permite lanzar nuevas líneas de hardware (ej. VR, sim-racing) sin migraciones `ALTER TABLE`. | **Sin `FOREIGN KEY` nativa:** se validan identificadores y tipos con `$jsonSchema` y lógica aplicativa antes de insertar.                              |
| **Velocidad transaccional**  | Elimina `JOIN`s al consultar pedidos y protege a MongoDB en picos de tráfico con Redis.      | **Consistencia eventual en caché:** un cambio de precio en MongoDB tarda en reflejarse; se mitiga con **TTL corto (`300s`)** e invalidación al editar. |
| **Inmutabilidad histórica**  | El snapshot `items[]` en `pedidos` garantiza auditoría exacta de lo pagado por el gamer.     | **Duplicación controlada:** se debe limitar el snapshot a nombre/precio pagado y mantener `stock` centralizado en `productos` y Redis.                 |
| **Arquitectura distribuida** | Permite escalar RAM (Redis) y almacenamiento documental (MongoDB) por separado.              | **Complejidad operativa de 2 motores:** mitigada estandarizando el entorno completo con `docker-compose.yml` y scripts idempotentes.                   |

#### Conclusión

Para **MegaShop Gaming**, la arquitectura **políglota (MongoDB + Redis)** es superior a una base relacional tradicional porque resuelve de forma nativa un **catálogo técnico heterogéneo**, acelera la lectura de **pedidos completos sin `JOIN`s** y protege el inventario y carritos durante **picos de concurrencia** en RAM. Un RDBMS sería preferible únicamente si el negocio priorizara contabilidad financiera multi-tabla estricta por encima de la flexibilidad de catálogo y la concurrencia en tiempo real.

---

## 📁 Estructura del Repositorio

```text
PARCIAL_BD_NOSQL/
├── docs/
│   └── evidencias/
│       ├── 01_mongodb_dataset_285.png
│       ├── 02_mongodb_consultas_negocio.png
│       ├── 03_mongodb_lookup_y_explain_esr.png
│       └── 04_redis_operaciones_vivo.png
├── mongodb/
│   ├── 01_init_schema.js
│   ├── 02_seed_gaming_dataset.js
│   └── 03_consultas_evaluacion.js
├── redis/
│   ├── 01_sesiones_y_tokens.redis
│   ├── 02_carrito_gaming.redis
│   ├── 03_tracking_pedidos_y_stock.redis
│   └── 04_cache_catalogo_y_ranking.redis
├── .gitignore
├── docker-compose.yml
└── README.md
```
