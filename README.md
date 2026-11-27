# 🛒 Proyecto MegaShop — Laboratorios NoSQL Multimodelo

Repositorio oficial para el desarrollo práctico de la asignatura **Bases de Datos no Relacionales** (Escuela de Tecnología — Zegel, 5to Ciclo, Ciclo 2026-II).
**Docente Titular:** Ing. Félix Rafael Contreras Martínez.

---

## 🏛️ Estructura Curricular Oficial del Curso

El curso se divide en **2 Bloques Académicos** estructurados a lo largo de 18 semanas de cátedra y laboratorio en vivo:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│               CURSO: BASES DE DATOS NO RELACIONALES (18 SEMANAS)                       │
├──────────────────────────────────────────┬─────────────────────────────────────────────┤
│      BLOQUE 1 (Semanas 01 a 10)          │         BLOQUE 2 (Semanas 11 a 18)          │
│     EVALUACIÓN PARCIAL DEF. (40%)        │         EVALUACIÓN FINAL DEF. (60%)         │
├──────────────────────────────────────────┼─────────────────────────────────────────────┤
│ S01: Introducción NoSQL & Evolución      │ S11: Comparación RDBMS, Teorema CAP & BASE  │
│ S02: Clasificación & Taxonomía NoSQL     │ S12: Arquitectura Distribuida de Cassandra │
│ S03: Infraestructura Docker Compose      │ S13: Modelado Columnar & Lenguaje CQL       │
│ S04: Modelado BSON & CRUD MongoDB        │ S14: Fundamentos de Bases de Grafos (Neo4j) │
│ S05: CRUD Avanzado & Benchmark 1M Docs   │ S15: Lenguaje Cypher & Algoritmos de Grafos │
│ S06: Framework de Agregación MongoDB     │ S16: Consideraciones Avanzadas en NoSQL     │
│ S07: Modelado Clave-Valor en Redis & TTL │ S17: Taller de Retroalimentación Final      │
│ S08: Casos de Uso Redis & Consolidación  │ S18: Sustentación Evaluación Final (EFD)    │
│ S09: Taller de Retroalimentación Parcial │                                             │
│ S10: Sustentación Evaluación Parcial(EPD)│                                             │
└──────────────────────────────────────────┴─────────────────────────────────────────────┘
```

---

## 🚀 Despliegue de Infraestructura con Docker Compose

Toda la plataforma corre sobre contenedores orquestados con `docker-compose.yml`:

```bash
# Iniciar servicios de base de datos
docker compose up -d

# Validar estado de los contenedores
docker compose ps
```

### Tabla Maestra de Conectividad y Credenciales

| Motor NoSQL | Contenedor | Puerto Host | Credenciales Oficiales | Herramienta GUI / CLI |
| :--- | :--- | :--- | :--- | :--- |
| **MongoDB 7.0** | `mongo-megashop` | `27017` | Usuario: `admin` / Clave: `zegel2026` / DB: `megashop_db` | `mongosh`, MongoDB Compass |
| **Redis 7.2** | `redis-megashop` | `6379`, `8001` | Clave: `redis2026` / Interfaz Web: `http://localhost:8001` | `redis-cli`, Redis Insight |
| **Cassandra 4.1**| `cassandra-megashop` | `9042` | Usuario: `cassandra` / Clave: `cassandra` | `cqlsh` |
| **Neo4j 5.15** | `neo4j-megashop` | `7474`, `7687` | Usuario: `neo4j` / Clave: `zegel2026` / Web: `http://localhost:7474` | Cypher Browser Web |

---

# 📚 GUÍA SEMANA A SEMANA DE LABORATORIOS

---

## 🟢 BLOQUE 1 (Semanas 01 a 10)

### 🔹 SEMANA 01: Introducción al Ecosistema NoSQL y Evolución de Bases de Datos
* **Presentación:** `Bases de Datos no Relacionales - Bloque 1.pptx` (Diapositivas 7 a 24).
* **Teoría:** Evolución de las BD, limitaciones del modelo relacional ante Big Data, volumen, velocidad y variedad.
* **Laboratorio en Vivo (Diapositivas 22 y 23):**
  ```bash
  # 1. Validar versiones locales de Docker:
  docker --version
  docker compose version

  # 2. Levantar contenedor temporal de prueba:
  docker run -d --name test-mongo -p 27017:27017 mongo:7.0
  docker exec -it test-mongo mongosh --eval "db.version()"
  docker stop test-mongo && docker rm test-mongo
  ```

---

### 🔹 SEMANA 02: Clasificación y Taxonomía de los Modelos NoSQL
* **Presentación:** `Bases de Datos no Relacionales - Bloque 1.pptx` (Diapositivas 25 a 42).
* **Teoría:** Las 4 familias NoSQL (Documental, Clave-Valor, Columnar, Grafos). Complejidad $O(1)$ Hash vs $O(\log N)$ B-Tree.
* **Laboratorio en Vivo (Diapositivas 38 a 40):**
  * Descargar imágenes oficiales:
    ```bash
    docker pull mongo:7.0
    docker pull redis/redis-stack-server:7.2.0-v10
    ```
  * Conexión a GUI:
    * **MongoDB Compass:** `mongodb://localhost:27017`
    * **Redis Insight:** [http://localhost:8001](http://localhost:8001)

---

### 🔹 SEMANA 03: Infraestructura y Contenedores: Docker Compose para NoSQL
* **Presentación:** `Bases de Datos no Relacionales - Bloque 1.pptx` (Diapositivas 43 a 60).
* **Teoría:** Orquestación con `docker-compose.yml`, redes bridge, aislamiento de entornos y persistencia en volúmenes.
* **Laboratorio en Vivo (Diapositivas 50 a 58):**
  ```bash
  # 1. Levantar clúster base:
  docker compose up -d mongo-megashop redis-megashop

  # 2. Inicializar esquemas y datos iniciales en MongoDB:
  docker exec mongo-megashop mongosh -u admin -p zegel2026 --authenticationDatabase admin /scripts/mongodb/01_init_schema_validation.js
  docker exec mongo-megashop mongosh -u admin -p zegel2026 --authenticationDatabase admin /scripts/mongodb/02_seed_catalogo_pedidos.js

  # 3. Comprobar clave-valor en Redis:
  docker exec -it redis-megashop redis-cli -a redis2026
  SET session:usr_9901 "carlos@email.com" EX 120
  GET session:usr_9901
  TTL session:usr_9901
  ```

---

### 🔹 SEMANA 04: Modelado de Documentos BSON y Consultas CRUD en MongoDB
* **Presentación:** `Bases de Datos no Relacionales - Bloque 1.pptx` (Diapositivas 61 a 77).
* **Teoría:** Documentos BSON, tipos de datos, embebido vs referenciado, validación `$jsonSchema`.
* **Laboratorio en Vivo en `mongosh` (Diapositivas 67 a 74):**
  ```javascript
  // Conectar: docker exec -it mongo-megashop mongosh -u admin -p zegel2026 --authenticationDatabase admin
  use megashop_db;

  // 1. Inserción atómica (Slide 68):
  db.comercios.insertOne({
    nombre: 'Polleria Criolla Real',
    categoria: 'Restaurante',
    ruc: '20888999111',
    direccion: { distrito: 'Miraflores', ciudad: 'Lima' },
    activo: true
  });

  // 2. Filtros y rangos (Slide 69):
  db.comercios.find({ categoria: 'Restaurante', activo: true });
  db.productos.find({ precio: { $gt: 20 } }, { nombre: 1, precio: 1, _id: 0 });

  // 3. Notación punto en subdocumentos (Slide 70):
  db.comercios.find({ 'direccion.distrito': 'Miraflores' });

  // 4. Actualizaciones con $set (Slide 71):
  db.pedidos.updateOne(
    { numero_orden: 'ORD-2026-0001' },
    { $set: { estado: 'ENTREGADO', fecha_entrega: new Date() } }
  );

  // 5. Eliminación segura (Slide 72):
  db.pedidos.deleteOne({ numero_orden: 'ORD-2026-9999' });
  ```

---

### 🔹 SEMANA 05: Manipulación Avanzada y Operaciones CRUD en MongoDB
* **Presentación:** `Bases de Datos no Relacionales - Bloque 1.pptx` (Diapositivas 78 a 102).
* **Teoría:** Filtros complejos `$elemMatch`, operadores atómicos (`$inc`, `$push`, `$addToSet`), árboles B-Tree, complejidad $O(\log N)$ vs $O(N)$, regla ESR (Equality, Sort, Range) y respaldos físicos.
* **Laboratorio en Vivo (Diapositivas 80 a 100):**
  * **Paso 0 (Slide 80): Carga obligatoria previa en `mongosh`:**
    ```javascript
    load('/scripts/mongodb/01_init_schema_validation.js');
    load('/scripts/mongodb/02_seed_catalogo_pedidos.js');
    ```
  * **Subtema 05.1 (Slide 83):** Filtro compuesto en arrays:
    ```javascript
    db.pedidos.find({
      items: { $elemMatch: { nombre: 'Hamburguesa Doble Angus', cantidad: { $gte: 1 } } }
    });
    ```
  * **Subtema 05.2 (Slide 86):** Updates atómicos múltiples:
    ```javascript
    db.productos.updateOne({ sku: 'PO-001' }, { $inc: { stock: -1 } });
    db.comercios.updateOne({ nombre: 'Burger Master Gourmet' }, { $addToSet: { tags: 'Gourmet' } });
    ```
  * **Subtema 05.3 (Slides 92 a 94): Benchmark 1 Millón de Registros:**
    ```javascript
    // Generar 1M de pedidos en ~8 segundos:
    load('/scripts/mongodb/04_benchmark_1m_pedidos.js');

    // Medición empírica COLLSCAN O(N) vs IXSCAN O(log N):
    load('/scripts/mongodb/05_test_benchmark_collscan_vs_ixscan.js');
    ```
  * **Subtema 05.4 (Slide 97 y 98): Regla ESR (Equality, Sort, Range):**
    ```javascript
    db.pedidos_benchmark.createIndex({ estado: 1, fecha_creacion: 1, total: 1 });
    db.pedidos_benchmark.find({ estado: 'ENTREGADO', total: { $gte: 50 } })
      .sort({ fecha_creacion: -1 })
      .explain('executionStats');
    ```
  * **Respaldos Automáticos (Slide 100):**
    * Windows: `.\02-mongodb\06_backup_automatico_megashop.ps1` y `.\02-mongodb\07_restaurar_backup_megashop.ps1`
    * Linux/macOS: `bash 02-mongodb/06_backup_automatico_megashop.sh` y `bash 02-mongodb/07_restaurar_backup_megashop.sh`

---

### 🔹 SEMANA 06: Framework de Agregación en MongoDB
* **Presentación:** `Bases de Datos no Relacionales - Bloque 1.pptx` (Diapositivas 103 a 119).
* **Teoría:** Tuberías multietapa (*Aggregation Pipelines*), optimización con `$match` al inicio, `$project`, `$group`, `$unwind`, `$lookup` y uso del flag `{ allowDiskUse: true }`.
* **Laboratorio en Vivo (Diapositivas 105 a 117):**
  * **Paso 0 (Slide 105):**
    ```javascript
    load('/scripts/mongodb/01_init_schema_validation.js');
    load('/scripts/mongodb/02_seed_catalogo_pedidos.js');
    ```
  * **Script Integral:**
    ```javascript
    load('/scripts/mongodb/08_laboratorio_aggregation_pipelines.js');
    ```
  * **Pipeline 1 - Filtrado & Proyección (Slide 110):**
    ```javascript
    db.pedidos.aggregate([
      { $match: { estado: { $in: ['ENTREGADO', 'EN_CAMINO'] }, 'ubicacion.distrito': { $in: ['Miraflores', 'San Isidro'] } } },
      { $project: { _id: 0, orden: '$numero_orden', distrito: '$ubicacion.distrito', total: 1, pago: '$metodo_pago' } }
    ]);
    ```
  * **Pipeline 2 - Agrupación & Métricas (Slide 113):**
    ```javascript
    db.pedidos.aggregate([
      { $group: { _id: '$ubicacion.distrito', totalVentas: { $sum: '$total' }, ticketPromedio: { $avg: '$total' }, cantidadPedidos: { $sum: 1 } } },
      { $sort: { totalVentas: -1 } }
    ]);
    ```
  * **Pipeline 3 - Desenrollado & Cruce Relacional (Slide 116):**
    ```javascript
    db.pedidos.aggregate([
      { $unwind: '$items' },
      { $lookup: { from: 'comercios', localField: 'comercio_id', foreignField: '_id', as: 'comercio_info' } },
      { $unwind: '$comercio_info' },
      { $group: { _id: '$items.nombre', comercio: { $first: '$comercio_info.nombre' }, totalUnidades: { $sum: '$items.cantidad' } } },
      { $sort: { totalUnidades: -1 } },
      { $limit: 5 }
    ]);
    ```
  * **Pipeline 4 - Big Data sobre 1M Registros (Slide 117):**
    ```javascript
    db.pedidos_benchmark.aggregate([
      { $match: { estado: 'ENTREGADO' } },
      { $group: { _id: '$distrito', facturacionTotal: { $sum: '$total' }, promedioTicket: { $avg: '$total' } } },
      { $sort: { facturacionTotal: -1 } }
    ], { allowDiskUse: true });
    ```

---

### 🔹 SEMANA 07: Modelado Clave-Valor en Redis & Rúbrica Parcial
* **Presentación:** `Bases de Datos no Relacionales - Bloque 1.pptx` (Diapositivas 126 a 146).
* **Repaso & Puente (Slide 128):** *De MongoDB (Disco) a Redis (Memoria RAM)* — cómo conviven ambos en MegaShop.
* **Caso Motivador (Slide 129):** *El Reto del Sub-Milisegundo en Hora Punta* (50,000 carritos en disco vs 0.2 ms en memoria RAM con Redis).
* **Teoría:** Arquitectura In-Memory (`CLAVE ➔ VALOR`), Anatomía de comandos (`:` y espacios, Slide 132), Event Loop monotarea, latencia sub-milisegundo, Strings, Contadores atómicos, Hashes, Lists y Sorted Sets (ZSET, Slides 136 y 137). Glosario Técnico (Slide 144) y Presentación de la Rúbrica Oficial de Evaluación Parcial (Slide 145).
* **Laboratorio en Vivo en `redis-cli` (Diapositivas 130 a 143):**
  * **Paso 0 (Slide 130): Dos formas de ejecutar los comandos en vivo (y Carga Rápida opcional):**
    * **Forma 1 — Terminal (`redis-cli`):** Ingresar y pegar bloque por bloque:
      ```bash
      docker exec -it redis-megashop redis-cli -a redis2026
      PING
      ```
    * **Forma 2 — Interfaz Web (`Redis Insight` - más visual):**
      1. Abrir [http://localhost:8001](http://localhost:8001) (dejar **Username VACÍO**, colocar Password: `redis2026` ➔ **Apply Changes**).
      2. Ir al menú **`Workbench`**, pegar todo el bloque de la diapositiva y presionar **`Run`**.
      3. Ir a **`Browser`** y presionar Refrescar para ver las claves, `Hashes` y el contador **TTL** en vivo.
    * **Opcional — Scripts de carga rápida (solo si deseas acelerar la clase ejecutando todo en lote):**
      ```bash
      docker exec -i redis-megashop sh -c "redis-cli -a redis2026 < /scripts/redis/01_sesiones_y_tokens.redis"
      docker exec -i redis-megashop sh -c "redis-cli -a redis2026 < /scripts/redis/02_carritos_compra_hashes.redis"
      docker exec -i redis-megashop sh -c "redis-cli -a redis2026 < /scripts/redis/03_ranking_repartidores_sorted_sets.redis"
      ```
  * **Subtema 07.1 (Slide 134): Diagnóstico del Event Loop y `SCAN` no bloqueante:**
    ```text
    PING
    SET app:status "ONLINE"
    SET app:version "MegaShop-2026.2"
    GET app:status
    DBSIZE
    SCAN 0 MATCH app:* COUNT 10
    ```
  * **Subtema 07.2 (Slide 139): Strings, Sesiones JSON con TTL y Contadores Atómicos (`01_sesiones_y_tokens.redis`):**
    ```text
    SET session:usr_9901 '{"user_id":"CLI-9901","nombre":"Carlos Sanchez","rol":"CLIENTE"}' EX 3600
    GET session:usr_9901
    TTL session:usr_9901
    SET token:pwd_reset:usr_9901 "xyz_secure_token_9918" EX 900
    TTL token:pwd_reset:usr_9901
    SET views:prod:BM-001 100
    INCR views:prod:BM-001
    INCRBY views:prod:BM-001 5
    GET views:prod:BM-001
    ```
  * **Subtema 07.3 - Parte 1 (Slide 142): Carrito de Compras con Hashes (`02_carritos_compra_hashes.redis`):**
    ```text
    DEL cart:usr_9901
    HSET cart:usr_9901 "prod_bm_001" 2 "prod_bm_002" 1
    EXPIRE cart:usr_9901 1800
    HINCRBY cart:usr_9901 "prod_bm_001" 1
    HGETALL cart:usr_9901
    HLEN cart:usr_9901
    HDEL cart:usr_9901 "prod_bm_002"
    HGETALL cart:usr_9901
    ```
  * **Subtema 07.3 - Parte 2 (Slide 143): Ranking con Sorted Sets y Colas FIFO con Lists (`03_ranking_repartidores_sorted_sets.redis`):**
    ```text
    DEL ranking:repartidores
    ZADD ranking:repartidores 4.95 "rep_pedro_gomez" 4.88 "rep_maria_quispe" 4.92 "rep_luis_rodriguez" 4.75 "rep_ana_torres"
    ZREVRANGE ranking:repartidores 0 2 WITHSCORES
    ZREVRANK ranking:repartidores "rep_luis_rodriguez"
    ZINCRBY ranking:repartidores 0.05 "rep_maria_quispe"
    ZREVRANGE ranking:repartidores 0 2 WITHSCORES
    LPUSH notificaciones:usr_9901 "Pedido ORD-2026-0001 recibido" "Repartidor Pedro en camino"
    RPOP notificaciones:usr_9901
    ```

---

### 🔹 SEMANA 08: Casos de Uso de Redis, Consolidación Bloque 1 & Preliminar
* **Presentación:** `Bases de Datos no Relacionales - Bloque 1.pptx` (Diapositivas 147 a 164).
* **Caso Motivador (Slide 149):** *¿Qué Pasa si se Apaga el Servidor RAM?* (Cache-Aside + Durabilidad híbrida RDB/AOF).
* **Teoría:** Caché volátil vs almacén persistente, patrón Cache-Aside (diagrama visual en Slide 155), ciclo de vida TTL (`EXPIRE`, `TTL`, `PERSIST`), políticas de desalojo LRU y mecanismos de persistencia en disco: Snapshotting (RDB) vs Append-Only File (AOF). Glosario Técnico (Slide 162) y Pautas de Entrega Preliminar (Slide 163).
* **Laboratorio en Vivo (Diapositivas 150 a 161):**
  * **Paso 0 (Slide 150): Ejecutar script oficial de Cache-Aside y Persistencia:**
    ```bash
    docker exec -i redis-megashop sh -c "redis-cli -a redis2026 < /scripts/redis/04_cache_aside_y_persistencia.redis"
    ```
  * **Subtema 08.1 (Slide 153): Comprobación en Vivo: MongoDB vs Redis:**
    * **¿Qué vamos a comprobar?** Que consultar datos en disco (MongoDB) toma varios milisegundos (y cientos de ms con 1M de registros), mientras que leer ese mismo resultado desde la memoria RAM (Redis) responde en **< 1 ms**, además de verificar que el carrito activo vive en RAM (`HSET`/`HGETALL`).
    ```bash
    // 1. Medir lectura en disco en MongoDB (mongosh):
    docker exec -it mongo-megashop mongosh -u admin -p zegel2026 --authenticationDatabase admin megashop_db
    db.comercios.find({ "direccion.distrito": "Miraflores" }).explain("executionStats").executionStats.executionTimeMillis
    db.pedidos.find().limit(1)

    // 2. Guardar en cache Redis y probar carrito en RAM (redis-cli):
    docker exec -it redis-megashop redis-cli -a redis2026
    SET cache:comercios:miraflores '[{"nombre":"Burger Master Gourmet"}]' EX 300
    GET cache:comercios:miraflores
    TTL cache:comercios:miraflores
    HSET cart:usr_9901 item1 "Hamburguesa Doble" qty 2
    HGETALL cart:usr_9901

    // 3. Comprobar latencia sub-milisegundo desde el host:
    docker exec -it redis-megashop redis-cli -a redis2026 --intrinsic-latency 2
    ```
    > **Tip docente:** Para mostrar un escaneo pesado de 1,000,000 de documentos en disco (~500 ms vs < 1 ms en Redis), ejecute en `mongosh`: `db.pedidos_benchmark.find({ distrito: "Miraflores" }).explain("executionStats").executionStats`
  * **Subtema 08.2 (Slide 157): Patrón Cache-Aside y Control de Ciclo de Vida TTL:**
    * **¿Qué vamos a hacer?** Simular una consulta guardada en caché con expiración automática (`EX 300`), extender su tiempo de vida (`EXPIRE`), quitarle la expiración (`PERSIST`) y volver a asignarle TTL para evitar datos obsoletos.
    ```text
    SET cache:comercios:miraflores '[{"nombre":"Burger Master Gourmet"},{"nombre":"Polleria Criolla Real"}]' EX 300
    GET cache:comercios:miraflores
    TTL cache:comercios:miraflores
    EXPIRE cache:comercios:miraflores 600
    PERSIST cache:comercios:miraflores
    TTL cache:comercios:miraflores
    EXPIRE cache:comercios:miraflores 300
    ```
  * **Subtema 08.3 (Slide 160): Snapshot RDB Asíncrono y Auditoría de Persistencia:**
    * **¿Qué vamos a hacer?** Forzar un respaldo en disco sin detener Redis (`BGSAVE`) y revisar los contadores de persistencia y consumo de RAM (`INFO`).
    ```text
    BGSAVE
    LASTSAVE
    INFO persistence
    INFO memory
    ```
  * **Subtema 08.3 (Slide 161): Comprobación Real: Reinicio y Persistencia:**
    * **¿Qué vamos a comprobar?** Que aunque el servidor Redis se reinicie o se corte la energía (`docker restart`), los datos guardados en RAM **no se pierden** porque Redis los recupera desde `dump.rdb` y `appendonlydir/` en `/data`.
    ```bash
    // 1. Guardar clave de prueba y forzar snapshot en disco:
    docker exec -it redis-megashop redis-cli -a redis2026 SET prueba:reinicio "Dato_Persistente_2026"
    docker exec -it redis-megashop redis-cli -a redis2026 BGSAVE

    // 2. Reiniciar el contenedor Redis (simula corte de energia):
    docker restart redis-megashop

    // 3. Comprobar que el dato sigue intacto tras el reinicio:
    docker exec -it redis-megashop redis-cli -a redis2026 GET prueba:reinicio
    docker exec -it redis-megashop redis-cli -a redis2026 HGETALL cart:usr_9901
    docker exec -it redis-megashop ls -lh /data
    // Resultado: veras appendonlydir/ y dump.rdb persistidos en /data
    ```

---

### 🔹 SEMANA 09: Taller de Retroalimentación Formativa Parcial
* **Presentación:** `Bases de Datos no Relacionales - Bloque 1.pptx` (Diapositivas 165 a 169).
* **Actividad:** Auditoría técnica de avances (sin código nuevo en clase; revisión de esquemas MongoDB, scripts de benchmark y estructuras Redis de Semanas 04–08). Subsanación de errores frecuentes y checklist previo a la sustentación.

---

### 🔹 SEMANA 10: Sustentación de la Evaluación Parcial Definitiva [EPD] (40%)
* **Presentación:** `Bases de Datos no Relacionales - Bloque 1.pptx` (Diapositivas 170 a 174).
* **Evaluación:** Sustentación técnica individual y grupal según rúbrica vigesimal oficial (0 - 20 pts). Cierre de la primera mitad del curso.

---

## 🟡 BLOQUE 2 (Semanas 11 a 18)

### 🔹 SEMANA 11: Comparación con RDBMS, Teorema CAP y Paradigma BASE
* **Presentación:** `Bases de Datos no Relacionales - Bloque 2.pptx` (Diapositivas 6 a 17).
* **Teoría:** Teorema CAP de Eric Brewer, imposibilidad del cuadrante CA en redes distribuidas, contraste ACID (Atomicidad, Consistencia, Aislamiento, Durabilidad) vs BASE (Basically Available, Soft state, Eventual consistency).
* **Laboratorio Arquitectónico (Slide 15):** Matriz de clasificación de componentes de MegaShop (Catálogo = AP / Pagos = CP).

---

### 🔹 SEMANA 12: Arquitectura Distribuida de Apache Cassandra
* **Presentación:** `Bases de Datos no Relacionales - Bloque 2.pptx` (Diapositivas 18 a 28).
* **Teoría:** Topología descentralizada Peer-to-Peer (*Masterless*), Protocolo Gossip, Token Ring, componentes internos: CommitLog, Memtable y SSTables.
* **Laboratorio con `nodetool` (Slide 26):**
  ```bash
  docker exec -it cassandra-megashop nodetool status
  docker exec -it cassandra-megashop nodetool info
  ```

---

### 🔹 SEMANA 13: Modelado Columnar en Cassandra y Lenguaje CQL
* **Presentación:** `Bases de Datos no Relacionales - Bloque 2.pptx` (Diapositivas 29 a 38).
* **Teoría:** Metodología *Query-Driven Modeling*, definición estricta de `Partition Key` (distribución física) vs `Clustering Key` (ordenamiento en disco), prevención del antipatrón `ALLOW FILTERING`.
* **Laboratorio en Vivo en `cqlsh` (Slide 36):**
  ```bash
  docker exec -it cassandra-megashop cqlsh -u cassandra -p cassandra
  ```
  ```sql
  -- Script: 04-cassandra/01_init_keyspace_tables.cql
  CREATE KEYSPACE IF NOT EXISTS megashop_analytics
  WITH replication = {'class': 'SimpleStrategy', 'replication_factor': 1};

  USE megashop_analytics;

  CREATE TABLE IF NOT EXISTS telemetria_repartidor (
      repartidor_id uuid,
      fecha text,
      hora_registro timestamp,
      latitud double,
      longitud double,
      bateria_pct int,
      velocidad_kmh double,
      PRIMARY KEY ((repartidor_id, fecha), hora_registro)
  ) WITH CLUSTERING ORDER BY (hora_registro DESC);

  SELECT * FROM telemetria_repartidor LIMIT 5;
  ```
* **Comprobación en `cqlsh`: Partition Key vs Error (Slide 40):**
  * **¿Qué vamos a comprobar?** Que Cassandra responde al instante cuando filtramos por la `Partition Key` (`pedido_id`), pero **rechaza con error `InvalidRequest`** cualquier consulta sin ella para proteger al clúster de escaneos lentos.
  ```sql
  -- 1. Conectarse a cqlsh e insertar evento de telemetria:
  docker exec -it cassandra-megashop cqlsh
  USE megashop_telemetry;
  INSERT INTO tracking_pedidos (pedido_id, evento_ts, latitud, longitud) VALUES ('ORD-2026-0001', toTimestamp(now()), -12.1211, -77.0297);

  -- 2. Consulta OPTIMA usando la Partition Key (directo al nodo):
  SELECT * FROM tracking_pedidos WHERE pedido_id = 'ORD-2026-0001';

  -- 3. Consulta PROHIBIDA sin Partition Key (comprueba el rechazo):
  SELECT * FROM tracking_pedidos WHERE latitud = -12.1211;
  -- Resultado esperado: InvalidRequest (Cassandra bloquea escaneo global)
  ```

---

### 🔹 SEMANA 14: Fundamentos de Bases de Datos de Grafos y Neo4j
* **Presentación:** `Bases de Datos no Relacionales - Bloque 2.pptx` (Diapositivas 42 a 55).
* **Teoría:** Modelo de Grafos de Propiedades (LGM), eliminación de la sobrecarga de JOINs relacionales (*Index-free Adjacency*).
* **Laboratorio en Vivo (Slides 52 y 53):**
  * Abrir interfaz gráfica **Neo4j Browser**: [http://localhost:7474](http://localhost:7474) (`neo4j` / `zegel2026`).
  * **Comprobación en Vivo: Primer Grafo en Neo4j (Slide 53):**
    * **¿Qué vamos a hacer?** Entrar a `cypher-shell`, crear dos nodos (`Cliente` y `Producto`), unirlos con una relación dirigida `[:COMPRO]` y consultar ese patrón en vivo (también visible gráficamente en `http://localhost:7474`).
    ```cypher
    // 1. Conectarse a la consola Cypher dentro del contenedor:
    docker exec -it neo4j-megashop cypher-shell -u neo4j -p zegel2026

    // 2. Crear 2 nodos y una relacion [:COMPRO] en tiempo real:
    CREATE (c:Cliente {id: 'C101', nombre: 'Ana Torres'})
    CREATE (p:Producto {sku: 'P001', nombre: 'Burger Master'})
    CREATE (c)-[:COMPRO {fecha: '2026-08-22', calificacion: 5}]->(p);

    // 3. Comprobar el grafo creado consultando el patron:
    MATCH (c:Cliente)-[r:COMPRO]->(p:Producto) RETURN c.nombre, type(r), p.nombre;
    // Tambien visible graficamente en http://localhost:7474
    ```

---

### 🔹 SEMANA 15: Lenguaje Declarativo Cypher y Algoritmos de Grafos
* **Presentación:** `Bases de Datos no Relacionales - Bloque 2.pptx` (Diapositivas 50 a 59).
* **Teoría:** Patrones visuales ASCII-Art con `MATCH ()-[]->()`, creación idempotente con `MERGE`, algoritmos de recomendación social y detección de fraude.
* **Laboratorio en Vivo en Cypher (Slide 56):**
  ```cypher
  // Script: 05-neo4j/01_init_nodos_relaciones.cypher
  MERGE (u1:Usuario {id: "USR-01", nombre: "Carlos Sanchez"})
  MERGE (u2:Usuario {id: "USR-02", nombre: "Valeria Mendoza"})
  MERGE (p1:Producto {id: "PROD-01", nombre: "Hamburguesa Doble Angus"})

  MERGE (u1)-[:COMPRO]->(p1)
  MERGE (u2)-[:COMPRO]->(p1)

  // Recomendación: "¿Quiénes compraron esto también compraron...?"
  MATCH (u:Usuario {id: "USR-02"})-[:COMPRO]->(p:Producto)<-[:COMPRO]-(otro:Usuario)-[:COMPRO]->(rec:Producto)
  WHERE NOT (u)-[:COMPRO]->(rec)
  RETURN rec.nombre AS Recomendacion, count(*) AS Frecuencia
  ORDER BY Frecuencia DESC;
  ```

---

### 🔹 SEMANA 16: Consideraciones Avanzadas en Soluciones NoSQL
* **Presentación:** `Bases de Datos no Relacionales - Bloque 2.pptx` (Diapositivas 67 a 78).
* **Teoría:** Replicación en clúster (Replica Sets), Sharding horizontal (Chunking, Router mongos), Consistencia Eventual afinada (Read/Write Concerns, Quorum), Seguridad RBAC y políticas de respaldo.
* **Comprobación en Vivo: RBAC y Backup Real (Slide 75):**
  * **¿Qué vamos a comprobar?** Que un usuario creado con rol `read` (`analista_bi`) puede consultar pero recibe **`not authorized`** si intenta borrar datos, y cómo generar un respaldo comprimido en caliente con `mongodump`.
  ```bash
  // 1. Conectarse a mongosh y crear usuario de solo lectura (RBAC):
  docker exec -it mongo-megashop mongosh -u admin -p zegel2026 --authenticationDatabase admin megashop_db
  db.createUser({ user: "analista_bi", pwd: "zegel_ro", roles: [{ role: "read", db: "megashop_db" }] })
  db.getUsers()

  // 2. Comprobar que analista_bi NO puede borrar documentos:
  docker exec -it mongo-megashop mongosh -u analista_bi -p zegel_ro --authenticationDatabase megashop_db megashop_db --eval "db.comercios.deleteMany({})"
  // Resultado esperado: MongoServerError: not authorized on megashop_db

  // 3. Ejecutar backup comprimido en caliente:
  docker exec -it mongo-megashop mongodump -u admin -p zegel2026 --authenticationDatabase admin --db megashop_db --archive=/tmp/backup_clase.gz --gzip
  ```

---

### 🔹 SEMANA 17: Taller de Retroalimentación Formativa Final
* **Presentación:** `Bases de Datos no Relacionales - Bloque 2.pptx` (Diapositivas 70 a 74).
* **Actividad:** Auditoría integral del ecosistema multimodelo políglota (MongoDB + Redis + Cassandra + Neo4j) y checklist previo a la entrega final.

---

### 🔹 SEMANA 18: Sustentación de la Evaluación Final Definitiva [EFD] (60%)
* **Presentación:** `Bases de Datos no Relacionales - Bloque 2.pptx` (Diapositivas 75 a 79).
* **Evaluación:** Sustentación final del proyecto integrador MegaShop según rúbrica vigesimal oficial. Cierre y balance académico del ciclo.

---

## 📁 Estructura del Repositorio de Código

```text
proyecto-megashop/
├── 02-mongodb/                               # [Bloque 1: Semanas 04, 05, 06]
│   ├── 01_init_schema_validation.js          # S04: Esquemas $jsonSchema
│   ├── 02_seed_catalogo_pedidos.js           # S04: Semillas de datos
│   ├── 03_consultas_crud_avanzadas.js        # S05: CRUD y operadores avanzados
│   ├── 04_benchmark_1m_pedidos.js            # S05: Generador 1M docs
│   ├── 05_test_benchmark_collscan_vs_ixscan.js# S05: Latencia COLLSCAN vs IXSCAN
│   ├── 06_backup_automatico_megashop.sh/.ps1 # S05: Respaldo con mongodump
│   ├── 07_restaurar_backup_megashop.sh/.ps1  # S05: Restauración con --drop
│   ├── 08_laboratorio_aggregation_pipelines.js# S06: Pipelines analíticos multietapa
│   └── backups/                              # S05: Directorio de archivos .gz
│
├── 03-redis/                                 # [Bloque 1: Semanas 07, 08]
│   ├── 01_sesiones_y_tokens.redis            # S07: Sesiones JSON, TTL y Contadores INCR
│   ├── 02_carritos_compra_hashes.redis       # S07: Carritos mutables con Hashes
│   ├── 03_ranking_repartidores_sorted_sets.redis # S07: Leaderboards ZSET y Colas Lists
│   └── 04_cache_aside_y_persistencia.redis   # S08: Patrón Cache-Aside, PERSIST y BGSAVE
│
├── 04-cassandra/                             # [Bloque 2: Semanas 12, 13]
│   └── 01_init_keyspace_tables.cql           # S13: Keyspace y Telemetría GPS
│
├── 05-neo4j/                                 # [Bloque 2: Semanas 14, 15]
│   └── 01_init_nodos_relaciones.cypher       # S15: Nodos, relaciones y Cypher
│
├── docker-compose.yml                        # Orquestador del clúster multimodelo
└── README.md                                 # Guía oficial semana a semana
```
