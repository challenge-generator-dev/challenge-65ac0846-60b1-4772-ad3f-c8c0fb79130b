# Implementación de CRUD de ordenes en DynamoDB

El sistema debe permitir la creación, lectura, actualización y eliminación de ordenes en una tabla DynamoDB. Cada orden tiene un identificador único, un estado, un monto y una fecha de creación. El sistema debe validar que el monto no sea negativo y que el estado sea uno de los permitidos (pendiente, procesado, cancelado). En caso de error, el sistema debe retornar un mensaje descriptivo. La API REST expuesta debe manejar correctamente los casos borde del dominio, como ordenes con montos negativos o estados no válidos.

## Informacion General

| Campo | Valor |
|-------|-------|
| **Tema** | CRUD de ordenes sobre DynamoDB |
| **Nivel** | advanced-l2 |
| **Tipo** | practical |
| **Tiempo estimado** | 8 horas |

## Fases del Reto

### Fase 0: Configuración del Proyecto

**Objetivo:** Tener el proyecto base del reto funcionando en tu máquina: clonar el repositorio, instalar las herramientas y verificar que compila y arranca antes de empezar a practicar.

**Tiempo estimado:** 15-30 minutos

**Instrucciones:**

- Instala las herramientas para ejecutar el proyecto: Node.js 18+ y npm · Terraform 1.5+.
- Clona el repositorio del reto (el enlace viene en la entrega del reto y en la sección "Repositorio del Proyecto" del PDF) y ábrelo en tu IDE.
- Instala las dependencias y compila ejecutando `(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders_table init -backend=false && terraform validate && terraform -chdir=modules/orders_table validate) && docker compose config -q` en la raíz del repositorio.
- Confirma que el comando termina sin errores: el proyecto arranca y sus pruebas corren.
- Ubica los archivos de práctica: son los que contienen `TODO(reto)` (búscalos en el repositorio). Lee el README.md y el AGENTS.md antes de empezar.

**Entregable:** El proyecto compila/arranca sin errores con `(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders_table init -backend=false && terraform validate && terraform -chdir=modules/orders_table validate) && docker compose config -q`.

<details>
<summary>Pistas de conocimiento</summary>

- Los archivos con `TODO(reto)` son el ejercicio: el resto del repositorio ya está resuelto y no hace falta tocarlo.
- Si el comando de verificación falla, revisa la versión de las herramientas instaladas antes de modificar código.
- AGENTS.md describe el reto, el comando de verificación y las reglas del repositorio.

</details>

### Fase 1: Configuración inicial y creación de la tabla DynamoDB

**Objetivo:** Configurar el entorno de desarrollo y crear la tabla DynamoDB para almacenar las ordenes.

**Tiempo estimado:** 2 horas

**Instrucciones:**

- Reanclea la fase a las piezas aws_dynamodb_table.orders (validación estática) y ensureOrdersTable (prueba con doble del cliente).
- No uses credenciales AWS reales: la tabla se valida con proveedor simulado y el bootstrap con un doble del cliente DynamoDB.
- El entregable verificable es: validate/plan sin errores y un bootstrap que crea la tabla si falta o reconoce la existente.
- No cambies el título, el orden ni el número de fases.

**Entregable:** Tabla orders declarada en Terraform y bootstrap idempotente de la tabla para entornos locales y de prueba, ambos verificados sin credenciales reales.

<details>
<summary>Pistas de conocimiento</summary>

- Uso de Terraform para la configuración de la infraestructura como código.

</details>

### Fase 2: Implementación de la API REST para operaciones CRUD

**Objetivo:** Implementar la API REST que permite realizar operaciones CRUD sobre las ordenes almacenadas en DynamoDB.

**Tiempo estimado:** 4 horas

**Instrucciones:**

- Implementar los endpoints de la API REST para crear, leer, actualizar y eliminar ordenes.
- Validar que el monto de la orden no sea negativo y que el estado sea uno de los permitidos.
- Manejar correctamente los casos borde del dominio, como ordenes con montos negativos o estados no válidos.

**Entregable:** API REST implementada con endpoints para operaciones CRUD sobre las ordenes.

<details>
<summary>Pistas de conocimiento</summary>

- Uso de Express para crear la API REST.
- Manejo de errores y validaciones en la API REST.

</details>

### Fase 3: Pruebas y optimización de la API REST

**Objetivo:** Realizar pruebas unitarias y de integración de la API REST y optimizar su rendimiento.

**Tiempo estimado:** 2 horas

**Instrucciones:**

- Reanclea la optimización a la pieza ListOrders y a su prueba de aceptación: límite acotado, cursor opaco y prohibición de lecturas sin límite.
- Conecta el listado paginado a la API reutilizando el estilo de OrdersController, sin cambiar los endpoints ya entregados ni el contrato de errores.
- Las pruebas unitarias aíslan el repositorio con el puerto OrderRepository; las de integración usan un doble del cliente o una instancia local de DynamoDB, nunca credenciales reales.
- Mide el rendimiento con una prueba repetible sobre páginas del mismo tamaño antes y después de la optimización; no cambies el título, el orden ni el número de fases.

**Entregable:** API REST con suite unitaria y de integración que aísla DynamoDB y con un listado paginado (GET /orders) cuyo costo queda acotado por el tamaño de página.

<details>
<summary>Pistas de conocimiento</summary>

- Uso de herramientas de testing para realizar pruebas unitarias y de integración.
- Técnicas de optimización de rendimiento para APIs REST.

</details>

## Dimensiones Evaluadas

- **queEs**: ¿Qué es una operación CRUD y cómo se implementa en una API REST?
- **paraQueSirve**: ¿Para qué sirve validar los datos de entrada en una API REST?
- **comoSeUsa**: ¿Cómo se usan las pruebas unitarias y de integración para asegurar la calidad de una API REST?
- **erroresComunes**: ¿Cuáles son los errores comunes al implementar una API REST y cómo se pueden evitar?
- **queDecisionesImplica**: ¿Qué decisiones implica optimizar el rendimiento de una API REST y cómo se pueden tomar?

## Criterios de Evaluacion

- Configuración correcta del entorno de desarrollo y creación de la tabla DynamoDB.
- Implementación correcta de la API REST con endpoints para operaciones CRUD.
- Validación correcta de los datos de entrada en la API REST.
- Manejo correcto de los casos borde del dominio en la API REST.
- Realización de pruebas unitarias y de integración de la API REST.
- Optimización del rendimiento de la API REST.

## Mapa de fases

La **Fase 0** es clonar el repositorio, instalar dependencias y correr las pruebas de aceptacion: todas fallan porque la logica de cada pieza esta pendiente.

| Fase | Pieza (skill) | Archivo:simbolo | Criterios | Prueba | Comando |
|------|---------------|-----------------|-----------|--------|---------|
| f1 — Configuración inicial y creación de la tabla DynamoDB | bootstrap idempotente de infraestructura de datos y manejo de errores del SDK | `app/src/infrastructure/dynamodb/ensureOrdersTable.ts:ensureOrdersTable` | La tabla orders queda definida como código con clave de partición orderId y modo de capacidad bajo demanda, sin credenciales reales.; El bootstrap es idempotente: crea la tabla si no existe y no falla si ya existe.; terraform validate y plan con proveedor simulado no reportan errores para la definición válida. | `app/src/acceptance/f1.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f1.test.ts` |
| f1 — Configuración inicial y creación de la tabla DynamoDB | modelado de una tabla DynamoDB como código y validación estática de infraestructura | — | La tabla orders queda definida como código con clave de partición orderId y modo de capacidad bajo demanda, sin credenciales reales.; El bootstrap es idempotente: crea la tabla si no existe y no falla si ya existe.; terraform validate y plan con proveedor simulado no reportan errores para la definición válida. | — | — |
| f2 — Implementación de la API REST para operaciones CRUD | acceso a datos con escrituras condicionales, mapeo de items y traducción de errores del SDK | `app/src/infrastructure/dynamodb/DynamoOrderRepository.ts:DynamoOrderRepository` | Los endpoints POST /orders, GET /orders/:id, PATCH /orders/:id y DELETE /orders/:id responden con los códigos 201, 200, 204, 400, 404, 409 y 503 según el caso.; Un orderId repetido en creación produce conflicto y no sobrescribe la orden existente.; Las reglas de negocio se prueban contra el puerto OrderRepository sin DynamoDB real y sin servidor Express.; Ningún mensaje interno del SDK ni stack trace se filtra en las respuestas HTTP de error. | `app/src/acceptance/f2.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f2 — Implementación de la API REST para operaciones CRUD | reglas de negocio de ordenes y orquestación de casos de uso sobre puertos | `app/src/application/orders/OrderService.ts:OrderService` | Los endpoints POST /orders, GET /orders/:id, PATCH /orders/:id y DELETE /orders/:id responden con los códigos 201, 200, 204, 400, 404, 409 y 503 según el caso.; Un orderId repetido en creación produce conflicto y no sobrescribe la orden existente.; Las reglas de negocio se prueban contra el puerto OrderRepository sin DynamoDB real y sin servidor Express.; Ningún mensaje interno del SDK ni stack trace se filtra en las respuestas HTTP de error. | `app/src/acceptance/f2.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f2 — Implementación de la API REST para operaciones CRUD | diseño de endpoints REST y mapeo de errores de dominio a HTTP | — | Los endpoints POST /orders, GET /orders/:id, PATCH /orders/:id y DELETE /orders/:id responden con los códigos 201, 200, 204, 400, 404, 409 y 503 según el caso.; Un orderId repetido en creación produce conflicto y no sobrescribe la orden existente.; Las reglas de negocio se prueban contra el puerto OrderRepository sin DynamoDB real y sin servidor Express.; Ningún mensaje interno del SDK ni stack trace se filtra en las respuestas HTTP de error. | `app/src/acceptance/f2.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f3 — Pruebas y optimización de la API REST | paginación con cursores opacos y control de costo de lectura | `app/src/application/orders/ListOrders.ts:ListOrders` | La suite unitaria y de integración se ejecuta sin credenciales reales y falla si se rompe el contrato de la API.; GET /orders devuelve páginas acotadas con nextCursor y nunca solicita una lectura sin límite.; Los cursores corruptos y los límites fuera de rango se rechazan con error de dominio sin consultar el repositorio.; El tiempo de respuesta del listado se mantiene acotado al tamaño de página en una prueba repetible. | `app/src/acceptance/f3.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f3.test.ts` |

## Pruebas de aceptacion

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

## Mapa de componentes

El repo tiene una carpeta por componente. Cada uno se instala y verifica dentro de la suya.

| Componente | Carpeta | Rol | Capa | Track | Tecnologias |
|---|---|---|---|---|---|
| `app` | `app/` | practice, chapter | server | Node | Express, DynamoDB |
| `infra` | `infra/` | support | infra | Terraform (AWS) | Terraform |
| `infra-local` | (raiz) | support | infra | Compose local | DynamoDB |

## Orden de arranque

1. `docker compose up -d` (en la raiz) — levanta la infraestructura local.
2. `cd infra && terraform init -backend=false && terraform -chdir=modules/orders_table init -backend=false && terraform validate && terraform -chdir=modules/orders_table validate` — componente `infra` (support).
3. `cd app && npm install --no-audit --no-fund && npm run build` — componente `app` (practice, chapter).

### Contratos entre componentes

- `app` expone http (api: http://localhost:3000):
  - `POST /orders`
  - `GET /orders/:id`
  - `GET /orders`
  - `PATCH /orders/:id`
  - `DELETE /orders/:id`

## Verificacion

El proyecto esta listo para trabajar cuando este comando corre sin errores:

```bash
(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders_table init -backend=false && terraform validate && terraform -chdir=modules/orders_table validate) && docker compose config -q
```

---

*Reto generado automaticamente por Challenge Generator - Pragma*
