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

> Documentación de las APIs: en construcción.
