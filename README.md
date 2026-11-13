# 🛒 Proyecto MegaShop — Laboratorios NoSQL Multimodelo

Repositorio oficial para las sesiones prácticas del curso **Bases de Datos no Relacionales** (Escuela de Tecnología — Zegel, 5to Ciclo, Ciclo 2026-II).
**Docente Titular:** Ing. Félix Rafael Contreras Martínez.

---

## 🏗️ Arquitectura Multimodelo del Ecosistema MegaShop

MegaShop implementa una arquitectura políglota donde cada motor NoSQL resuelve una necesidad técnica específica del negocio:

```
┌────────────────────────────────────────────────────────────────────────┐
│                        ECOSISTEMA MEGAPSHOP                            │
├─────────────────┬──────────────────┬─────────────────┬─────────────────┤
│    DOCUMENTAL   │   CLAVE-VALOR    │    COLUMNAS     │      GRAFOS     │
│   (MongoDB 7)   │    (Redis 7)     │  (Cassandra 4)  │    (Neo4j 5)    │
├─────────────────┼──────────────────┼─────────────────┼─────────────────┤
│ Catálogo,       │ Sesiones TTL,    │ Telemetría GPS, │ Recomendaciones │
│ Comercios,      │ Carritos,        │ Transacciones   │ sociales,       │
│ Pedidos y CRUD  │ Ranking en vivo  │ masivas O(1)    │ Grafos clientes │
│ (Sesiones 4-6)  │ (Sesiones 7-8)   │ (Sesiones 9-11) │ (Sesiones 12-14)│
└─────────────────┴──────────────────┴─────────────────┴─────────────────┘
```

---

## 🚀 Despliegue Rápido de la Infraestructura con Docker

Para levantar todos los contenedores o uno específico:

```bash
# Iniciar todos los motores (MongoDB, Redis, Cassandra, Neo4j)
docker compose up -d

# Verificar el estado de salud de los contenedores
docker compose ps
```

### Tabla de Conexiones y Credenciales

| Motor NoSQL | Contenedor | Puerto Host | Credenciales / Acceso | CLI / Herramienta |
| :--- | :--- | :--- | :--- | :--- |
| **MongoDB 7.0** | `mongo-megashop` | `27017` | `admin` / `zegel2026` / DB: `megashop_db` | `mongosh`, Compass |
| **Redis 7.2** | `redis-megashop` | `6379`, `8001` | Password: `redis2026` / GUI: `http://localhost:8001` | `redis-cli`, Redis Insight |
| **Cassandra 4.1**| `cassandra-megashop` | `9042` | `cassandra` / `cassandra` | `cqlsh` |
| **Neo4j 5.15** | `neo4j-megashop` | `7474`, `7687` | `neo4j` / `zegel2026` / GUI: `http://localhost:7474` | Cypher Browser |

---

# 📚 Guía Paso a Paso de Laboratorios por Sesión

---

## 🟢 BLOQUE 1: BASES DE DATOS ORIENTADAS A DOCUMENTOS (MONGODB)

### 🔹 SESIÓN 01 al 03: Fundamentos, NoSQL vs SQL y Modelado
* **Sesión 01:** Repaso NoSQL, Teorema CAP, PACELC y Modelos de Consistencia.
* **Sesión 02:** NoSQL vs RDBMS. Decisión técnica: Cuándo normalizar vs desnormalizar.
* **Sesión 03:** Big O Complexity en motores NoSQL ($O(1)$ Hash vs $O(\log N)$ B-Tree vs $O(N)$ Scan).

---

### 🔹 SESIÓN 04: Esquemas y Validaciones en MongoDB
* **Enfoque:** Inicialización de colecciones con esquema estricto `$jsonSchema`, reglas de validación en Comercios, Productos y Pedidos, e inserción de semillas base.
* **Comandos en Terminal:**
  ```bash
  # 1. Ingresar al contenedor de MongoDB:
  docker exec -it mongo-megashop mongosh -u admin -p zegel2026 --authenticationDatabase admin

  # 2. Cargar esquemas de validación e índices:
  load('/scripts/mongodb/01_init_schema_validation.js');

  # 3. Cargar catálogo semilla inicial:
  load('/scripts/mongodb/02_seed_catalogo_pedidos.js');
  ```
* **Verificación:**
  ```javascript
  use megashop_db;
  show collections; // comercios, productos, pedidos
  db.comercios.countDocuments(); // Debe retornar 4
  db.productos.countDocuments(); // Debe retornar 9
  db.pedidos.countDocuments();   // Debe retornar 6
  ```

---

### 🔹 SESIÓN 05: Consultas Avanzadas, CRUD, Benchmarking y Backups
* **Enfoque:** Operadores de consulta (`$gt`, `$in`, `$elemMatch`), actualizaciones atómicas (`$set`, `$inc`, `$push`), benchmark de 1M de registros (COLLSCAN vs IXSCAN) y respaldos físicos automáticos con `mongodump`.
* **Comandos en `mongosh`:**
  ```javascript
  // Operaciones CRUD avanzadas
  load('/scripts/mongodb/03_consultas_crud_avanzadas.js');

  // Generador masivo de 1,000,000 registros para benchmark
  load('/scripts/mongodb/04_benchmark_1m_pedidos.js');

  // Experimento empírico de latencia (COLLSCAN vs IXSCAN)
  load('/scripts/mongodb/05_test_benchmark_collscan_vs_ixscan.js');
  ```
* **Laboratorio de Backups Automáticos:**
  * En Linux / macOS:
    ```bash
    bash 02-mongodb/06_backup_automatico_megashop.sh
    bash 02-mongodb/07_restaurar_backup_megashop.sh
    ```
  * En Windows PowerShell:
    ```powershell
    .\02-mongodb\06_backup_automatico_megashop.ps1
    .\02-mongodb\07_restaurar_backup_megashop.ps1
    ```

---

### 🔹 SESIÓN 06: Framework de Agregación en MongoDB
* **Enfoque:** Tuberías de transformación (*Aggregation Pipelines*), filtrado temprano `$match`, proyección `$project`, agrupación `$group`, desenrollado de arrays `$unwind` y cruces `$lookup`.
* **Comandos en `mongosh`:**
  ```javascript
  // Asegurar carga de esquemas y semillas base
  load('/scripts/mongodb/01_init_schema_validation.js');
  load('/scripts/mongodb/02_seed_catalogo_pedidos.js');

  // Ejecutar los 4 pipelines de negocio analíticos
  load('/scripts/mongodb/08_laboratorio_aggregation_pipelines.js');
  ```
* **Pipelines de Clase:**
  * **Diapositiva 108:** Auditoría de pedidos en Miraflores y San Isidro (`$match` + `$project`).
  * **Diapositiva 111:** Tablero de facturación y ticket promedio por distrito (`$group` + `$sum` + `$avg` + `$addToSet`).
  * **Diapositiva 114:** Ranking Top 5 productos cruzado con comercios (`$unwind` + `$lookup` + `$group`).
  * **Diapositiva 115:** Big Data Pipeline sobre 1M de registros con `{ allowDiskUse: true }`.

---

## 🔴 BLOQUE 2: BASES DE DATOS CLAVE-VALOR (REDIS)

### 🔹 SESIÓN 07: Estructuras en Memoria y Sesiones con TTL
* **Enfoque:** Arquitectura In-Memory, persistencia RDB vs AOF, Strings, Tokens y Sesiones de usuario con tiempo de vida (*TTL*).
* **Conexión al CLI de Redis:**
  ```bash
  docker exec -it redis-megashop redis-cli -a redis2026
  ```
* **Ejecutar Script de Sesiones:**
  ```bash
  # Desde PowerShell o terminal host:
  docker exec -i redis-megashop redis-cli -a redis2026 < 03-redis/01_sesiones_y_tokens.redis
  ```
* **Prueba interactiva en `redis-cli`:**
  ```text
  AUTH redis2026
  SET session:usr_9901 '{"user_id":"CLI-9901","email":"carlos@email.com"}' EX 3600
  GET session:usr_9901
  TTL session:usr_9901
  ```

---

### 🔹 SESIÓN 08: Carrito de Compras (Hashes) y Ranking en Vivo (Sorted Sets)
* **Enfoque:** Colecciones de hashes atómicos (`HSET`, `HINCRBY`, `HDEL`) para carritos de compra y tablas de clasificación en tiempo real (`ZADD`, `ZREVRANGE`) con Sorted Sets.
* **Ejecutar Scripts de Clase:**
  ```bash
  # 1. Laboratorio de Carrito con Hashes:
  docker exec -i redis-megashop redis-cli -a redis2026 < 03-redis/02_carritos_compra_hashes.redis

  # 2. Laboratorio de Leaderboard / Ranking con Sorted Sets:
  docker exec -i redis-megashop redis-cli -a redis2026 < 03-redis/03_ranking_repartidores_sorted_sets.redis
  ```
* **GUI Web:** Acceder a **Redis Insight** en el navegador: [http://localhost:8001](http://localhost:8001)

---

## 🟡 BLOQUE 3: BASES DE DATOS ORIENTADAS A COLUMNAS (APACHE CASSANDRA)

### 🔹 SESIÓN 09 al 11: Particionamiento Masivo, CQL y Telemetría GPS
* **Enfoque:** Arquitectura distribuida Peer-to-Peer (*Masterless*), Gossip Protocol, Particionamiento por Hashing de la Partition Key y Series Temporales.
* **Conexión a Cassandra CLI (`cqlsh`):**
  ```bash
  docker exec -it cassandra-megashop cqlsh -u cassandra -p cassandra
  ```
* **Inicialización de Keyspace y Tablas:**
  ```bash
  # Ejecutar script CQL desde el host:
  docker exec -i cassandra-megashop cqlsh -u cassandra -p cassandra < 04-cassandra/01_init_keyspace_tables.cql
  ```
* **Consultas de Clase:**
  ```sql
  USE megashop_analytics;
  DESCRIBE TABLES;
  -- Consultar telemetría de un repartidor ordenada cronológicamente (Clustering Key DESC):
  SELECT * FROM telemetria_repartidor LIMIT 5;
  ```

---

## 🟣 BLOQUE 4: BASES DE DATOS ORIENTADAS A GRAFOS (NEO4J)

### 🔹 SESIÓN 12 al 14: Grafos de Propiedades, Lenguaje Cypher y Recomendaciones
* **Enfoque:** Nodos, Propiedades, Relaciones direccionadas, Traversals sin JOINs y Algoritmos de recomendación en redes sociales de compra.
* **Entorno Web Visual:**
  Abrir en el navegador [http://localhost:7474](http://localhost:7474) con credenciales `neo4j` / `zegel2026`.
* **Carga de Datos en Cypher:**
  Copiar y pegar el contenido de `05-neo4j/01_init_nodos_relaciones.cypher` en la barra de ejecución web de Neo4j Browser.
* **Consulta de Recomendación Social ("Quienes compraron esto también compraron..."):**
  ```cypher
  MATCH (u:Usuario {id: "USR-02"})-[:COMPRO]->(p:Producto)<-[:COMPRO]-(otro:Usuario)-[:COMPRO]->(rec:Producto)
  WHERE NOT (u)-[:COMPRO]->(rec)
  RETURN rec.nombre AS Recomendacion, count(*) AS Frecuencia
  ORDER BY Frecuencia DESC;
  ```

---

## 📂 Directorio Completo del Proyecto

```text
proyecto-megashop/
├── 02-mongodb/                              # [Bloque 1: Sesiones 04-06]
│   ├── 01_init_schema_validation.js         # Esquemas $jsonSchema
│   ├── 02_seed_catalogo_pedidos.js          # Semilla base coherente
│   ├── 03_consultas_crud_avanzadas.js        # Operaciones CRUD y operadores avanzados
│   ├── 04_benchmark_1m_pedidos.js            # Generador 1M docs
│   ├── 05_test_benchmark_collscan_vs_ixscan.js # Benchmark de latencia
│   ├── 06_backup_automatico_megashop.sh/.ps1 # Respaldos automáticos con gzip
│   ├── 07_restaurar_backup_megashop.sh/.ps1  # Restauración con --drop
│   ├── 08_laboratorio_aggregation_pipelines.js # Pipelines de agregación multietapa
│   └── backups/                             # Almacén de dumps comprimidos
│
├── 03-redis/                                # [Bloque 2: Sesiones 07-08]
│   ├── 01_sesiones_y_tokens.redis           # Sesiones en memoria con TTL
│   ├── 02_carritos_compra_hashes.redis      # Carritos con Hashes (HSET, HINCRBY)
│   └── 03_ranking_repartidores_sorted_sets.redis # Leaderboard con Sorted Sets
│
├── 04-cassandra/                            # [Bloque 3: Sesiones 09-11]
│   └── 01_init_keyspace_tables.cql          # Keyspace, Clustering Keys y telemetría GPS
│
├── 05-neo4j/                                # [Bloque 4: Sesiones 12-14]
│   └── 01_init_nodos_relaciones.cypher      # Nodos, Relaciones y Recomendación Social
│
├── docker-compose.yml                       # Orquestador del clúster NoSQL multimodelo
└── README.md                                # Guía integral del curso
```
