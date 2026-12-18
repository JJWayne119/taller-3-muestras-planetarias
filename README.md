# Catálogo de Muestras Planetarias y Anomalías Biológicas

Servidor **NestJS** (TypeScript, ESM) para una base científica de exploración planetaria. Permite **consultar, crear, editar y eliminar** muestras geológicas y anomalías biológicas mediante:

- una **API REST** en `/samples`,
- una **API GraphQL** en `/graphql` (con GraphiQL para probarla desde el navegador),
- una **interfaz web** en `/` que usa cualquiera de las dos APIs y funciona en móvil.

Temas aplicados: **Programación Orientada a Aspectos (AOP)**, **GitFlow** y **Clean Code**.

## Requisitos

- Node.js 20 o superior (probado con Node 24) y npm.

## Instalación y ejecución

```bash
npm install          # instala las dependencias
npm run start:dev    # modo desarrollo (recarga al guardar)
# o bien
npm run build        # compila a dist/
npm run start:prod   # ejecuta la versión compilada
```

Por defecto escucha en el puerto **3000** (se puede cambiar con la variable de entorno `PORT`).

| Servicio | URL |
|---|---|
| Interfaz web | http://localhost:3000 |
| API REST | http://localhost:3000/samples |
| API GraphQL y GraphiQL | http://localhost:3000/graphql |

Otros scripts: `npm test` (pruebas unitarias), `npm run test:e2e` (pruebas de punta a punta), `npm run lint` (análisis estático).

## Modelo de datos

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | string | Identificador único generado por el servidor (p. ej. `SMP-1A2B3C4D`). No se puede editar. |
| `title` | string | Título (obligatorio). |
| `description` | string | Descripción (obligatoria). |
| `status` | enum | Estado actual. |
| `properties` | enum[] | Propiedades detectadas: al menos una y sin repetir. |
| `collectedAt` | string | Fecha de recolección en formato ISO `YYYY-MM-DD`. |
| `sector` | enum | Sector o bioma de exploración. |

### Valores de los enums: REST vs. GraphQL

En **REST** (y en la interfaz) se usan los valores legibles, **con tilde**. En **GraphQL** los enums se escriben con su **nombre en mayúsculas**, porque GraphQL no admite espacios ni tildes en los valores de un enum.

| Enum | Valor REST | Valor GraphQL |
|---|---|---|
| Estado | `Quarantined` | `QUARANTINED` |
| Estado | `Scanning` | `SCANNING` |
| Estado | `Cataloged` | `CATALOGED` |
| Estado | `Decommissioned` | `DECOMMISSIONED` |
| Propiedad | `Radioactive` | `RADIOACTIVE` |
| Propiedad | `Organic` | `ORGANIC` |
| Propiedad | `Crystalline` | `CRYSTALLINE` |
| Propiedad | `Volatile` | `VOLATILE` |
| Sector | `Cráter Norte` | `CRATER_NORTE` |
| Sector | `Subsuelo Alpha` | `SUBSUELO_ALPHA` |
| Sector | `Zona Abisal` | `ZONA_ABISAL` |

## API REST (`/samples`)

| Método | Ruta | Acción | Respuesta |
|---|---|---|---|
| GET | `/samples` | Lista todas las muestras | 200 |
| GET | `/samples/:id` | Obtiene una muestra | 200 / 404 |
| POST | `/samples` | Crea una muestra | 201 / 400 |
| PATCH | `/samples/:id` | Edita uno o varios campos | 200 / 400 / 404 |
| DELETE | `/samples/:id` | Elimina una muestra y la devuelve | 200 / 404 |

Ejemplos con `curl`:

```bash
# Listar
curl http://localhost:3000/samples

# Obtener una
curl http://localhost:3000/samples/SMP-001

# Crear
curl -X POST http://localhost:3000/samples \
  -H "Content-Type: application/json" \
  -d '{"title":"Geoda radiante","description":"Geoda con trazas de uranio","status":"Quarantined","properties":["Radioactive","Crystalline"],"collectedAt":"2026-12-14","sector":"Cráter Norte"}'

# Editar (solo los campos enviados; el id no se puede cambiar)
curl -X PATCH http://localhost:3000/samples/SMP-001 \
  -H "Content-Type: application/json" \
  -d '{"status":"Cataloged"}'

# Eliminar
curl -X DELETE http://localhost:3000/samples/SMP-001
```

Respuesta de ejemplo al crear (201):

```json
{"id":"SMP-3F9A1C2B","title":"Geoda radiante","description":"Geoda con trazas de uranio","status":"Quarantined","properties":["Radioactive","Crystalline"],"collectedAt":"2026-12-14","sector":"Cráter Norte"}
```

### Formato uniforme de errores

Todos los errores REST tienen la misma forma (la genera el filtro global de excepciones):

```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": ["sector must be one of the following values: Cráter Norte, Subsuelo Alpha, Zona Abisal"],
  "path": "/samples",
  "timestamp": "2026-12-16T22:10:00.000Z"
}
```

## API GraphQL (`/graphql`)

Abre http://localhost:3000/graphql en el navegador para usar **GraphiQL**.

| Tipo | Operación | Argumentos |
|---|---|---|
| Query | `samples` | — |
| Query | `sample` | `id: ID!` |
| Mutation | `createSample` | `input: CreateSampleDto!` |
| Mutation | `updateSample` | `id: ID!`, `input: UpdateSampleDto!` (campos opcionales) |
| Mutation | `removeSample` | `id: ID!` |

```graphql
query {
  samples { id title status properties collectedAt sector }
}

query {
  sample(id: "SMP-001") { id title status }
}

mutation {
  createSample(input: {
    title: "Espora abisal"
    description: "Colonia orgánica bioluminiscente"
    status: QUARANTINED
    properties: [ORGANIC, VOLATILE]
    collectedAt: "2026-12-15"
    sector: ZONA_ABISAL
  }) { id title sector }
}

mutation {
  updateSample(id: "SMP-001", input: { status: CATALOGED }) { id status }
}

mutation {
  removeSample(id: "SMP-001") { id }
}
```

Las mismas operaciones con `curl`:

```bash
curl -X POST http://localhost:3000/graphql -H "Content-Type: application/json" \
  -d '{"query":"{ samples { id title status sector } }"}'

curl -X POST http://localhost:3000/graphql -H "Content-Type: application/json" \
  -d '{"query":"mutation($input: CreateSampleDto!) { createSample(input: $input) { id sector } }","variables":{"input":{"title":"Espora abisal","description":"Colonia orgánica","status":"QUARANTINED","properties":["ORGANIC"],"collectedAt":"2026-12-15","sector":"ZONA_ABISAL"}}}'

curl -X POST http://localhost:3000/graphql -H "Content-Type: application/json" \
  -d '{"query":"mutation { updateSample(id: \"SMP-001\", input: { status: CATALOGED }) { id status } }"}'

curl -X POST http://localhost:3000/graphql -H "Content-Type: application/json" \
  -d '{"query":"mutation { removeSample(id: \"SMP-001\") { id } }"}'
```

Los errores de GraphQL usan el mismo contenido en `extensions` y **no incluyen stacktrace**:

```json
{"errors":[{"message":"No existe una muestra con el ID \"NOPE\"","path":["sample"],"extensions":{"code":"NOT_FOUND","statusCode":404,"error":"Not Found","message":"No existe una muestra con el ID \"NOPE\""}}],"data":null}
```

## Interfaz web

En http://localhost:3000 se puede elegir el canal (**REST** o **GraphQL**) y crear, editar y eliminar muestras. La interfaz traduce los enums entre REST y GraphQL, escapa todos los datos antes de mostrarlos y se adapta a pantallas de móvil (el formulario pasa a una columna).

## Programación Orientada a Aspectos (AOP)

Las responsabilidades transversales están fuera de los controladores y resolvers, y se registran de forma global en `src/main.ts`:

| Aspecto | Archivo | Qué hace |
|---|---|---|
| Interceptor de logging | `src/common/interceptors/logging.interceptor.ts` | Registra cada operación REST y GraphQL, su duración y si terminó bien o falló. |
| Filtro global de excepciones | `src/common/filters/all-exceptions.filter.ts` | Registra los errores con `Logger` (warn para 4xx, error para 5xx) y devuelve respuestas uniformes en REST y GraphQL. |
| Pipe de validación | `ValidationPipe` (global) | Valida los DTOs con class-validator y rechaza los campos desconocidos. |

## Logs

Se usa el `Logger` de NestJS. Ejemplo de salida:

```
[Nest] LOG [SamplesService] Muestra creada con ID: SMP-3F9A1C2B
[Nest] LOG [LoggingInterceptor] [REST] POST /samples -> OK (2ms)
[Nest] WARN [SamplesService] Muestra no encontrada con ID: NOPE
[Nest] WARN [LoggingInterceptor] [GraphQL] Query.sample -> FALLÓ (1ms)
[Nest] WARN [AllExceptionsFilter] [GraphQL] Query.sample -> 404 Not Found: No existe una muestra con el ID "NOPE"
```

## Estructura del proyecto

```
public/                         Interfaz web (index.html, styles.css, app.js)
src/main.ts                     Arranque y registro global de los aspectos
src/app.module.ts               Módulo raíz: archivos estáticos, GraphQL y módulo de muestras
src/common/interceptors/        Interceptor de logging (AOP)
src/common/filters/             Filtro global de excepciones (AOP)
src/samples/enums/              SampleStatus, SampleProperty, ExplorationSector
src/samples/entities/           Modelo PlanetarySample
src/samples/dto/                CreateSampleDto y UpdateSampleDto (validación)
src/samples/samples.service.ts  Lógica del catálogo (en memoria) y su prueba unitaria
src/samples/samples.controller.ts  API REST
src/samples/samples.resolver.ts    API GraphQL
test/                           Pruebas e2e
```

> Los datos se guardan en memoria: al reiniciar el servidor vuelven las dos muestras de ejemplo.

## Flujo de trabajo (GitFlow)

- `main`: versión entregada (solo recibe merges de `release/*`).
- `develop`: integración; cada funcionalidad entra por Pull Request con merge commit.
- `feature/base`: configuración inicial del proyecto y `.gitignore`.
- `feature/aop-logging`: interceptor de logging, filtro de excepciones y registro global.
- `feature/samples-domain`: enums, entidad, DTOs, servicio, API REST y API GraphQL.
- `feature/web-ui`: interfaz web y pruebas e2e.
- `feature/docs`: este README.
- `release/1.0.0`: cierre de la versión, fusionada en `main` (etiqueta `v1.0.0`) y de vuelta en `develop`.
