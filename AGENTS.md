# AGENTS.md

Instrucciones para el agente de IA que abra este repositorio (Claude Code, Cursor, Codex, Copilot, Gemini). Se cargan solas: no hay que pegar nada en ningun chat.

## Que es este repositorio

Es el codigo base de un reto de aprendizaje de Pragma: **Implementación de CRUD de ordenes en DynamoDB**.

| | |
|---|---|
| Tema | CRUD de ordenes sobre DynamoDB |
| Nivel | advanced-l2 |
| Chapter | Backend |
| Especialidad | Node |
| Stack | TypeScript / Express 4 |
| Patron arquitectonico | arquitectura hexagonal por puertos y adaptadores, con dominio y casos de uso aislados, adaptador HTTP Express, persistencia DynamoDB y composición de dependencias en el arranque |
| Tiempo estimado | 8 horas |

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

## Receta del stack

Esqueleto obligatorio:

- `package.json y tsconfig.json en la raiz`
- `src/main.ts como bootstrap`
- `src/domain con entidades y puertos`
- `src/application con casos de uso`
- `src/infrastructure con repositorios y controller`
- `Express como framework (vinculante: no mezcles otro framework del mismo ecosistema)`

Trampas conocidas:

- No inventes versiones de npm. Usa rango con caret (`^5.7.2`) sobre una version que exista, o deja que el paquete la resuelva. Una version inexistente (ej. `@types/react-router-dom@6.19.0`) hace fallar `npm install` con ETARGET y el proyecto no instala.
- Los paquetes `@types/*` solo hacen falta para librerias que no traen sus propios tipos. React Router, NestJS y Prisma ya los traen: agregar `@types/` de esos rompe o sobra.
- El `tsconfig.json` es obligatorio: sin el, `tsc` no sabe que compilar.

Dependencias:

- @aws-sdk/client-dynamodb 3.1188.0
- @aws-sdk/lib-dynamodb 3.1188.0
- @types/compression 1.8.1
- @types/supertest 7.2.1
- compression 1.8.2
- dotenv 18.0.10
- express 4.22.3
- helmet 9.0.0
- ts-node 10.9.2
- @types/express 4.17.25
- @types/node 22.20.5
- typescript 5.7.3
- jest 29.7.0
- ts-jest 29.2.5
- @types/jest 29.5.14

## Tu tarea

Dejar este proyecto en estado **verificable**: que el comando de verificacion corra sin errores. Escribi los archivos en disco, en este repositorio. No generes ZIPs ni archivos adjuntos.

En orden:

1. Segui el orden de arranque del mapa de componentes (infraestructura local primero) y corre `(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders_table init -backend=false && terraform validate && terraform -chdir=modules/orders_table validate) && docker compose config -q` desde la raiz: mira que falla.
2. Completa lo que falte de la lista de abajo: manifiesto de dependencias, punto de entrada, capa de interfaz y las capas del patron declarado.
3. Arregla SOLO los errores que impiden compilar o arrancar.
4. Volve a correr `(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders_table init -backend=false && terraform validate && terraform -chdir=modules/orders_table validate) && docker compose config -q` hasta que pase.
5. Pará ahí.

## Regla dura: las fases son trabajo del humano

**PROHIBIDO implementar los entregables de las fases.** El valor del reto esta en que la persona los resuelva. Tu trabajo es que tenga un proyecto que arranca; el hueco pedagogico se queda como esta.

No resuelvas nada de esto:

- **Fase 1 — Configuración inicial y creación de la tabla DynamoDB**: Tabla orders declarada en Terraform y bootstrap idempotente de la tabla para entornos locales y de prueba, ambos verificados sin credenciales reales.
- **Fase 2 — Implementación de la API REST para operaciones CRUD**: API REST implementada con endpoints para operaciones CRUD sobre las ordenes.
- **Fase 3 — Pruebas y optimización de la API REST**: API REST con suite unitaria y de integración que aísla DynamoDB y con un listado paginado (GET /orders) cuyo costo queda acotado por el tamaño de página.

Distincion operativa:

- **Arreglar** (si): import faltante, tipo que no existe, dependencia sin declarar, error de sintaxis, archivo referenciado que no existe.
- **No tocar** (no): logica de negocio incompleta, validaciones ausentes, secretos hardcodeados, APIs deprecadas que funcionan, concurrencia insegura, patrones mejorables. Eso es lo que la persona tiene que encontrar.

## Superficie de practica (NO completes)

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs. No toques la logica que el reto pide completar.

- [ ] `app/src/infrastructure/dynamodb/ensureOrdersTable.ts` — La pieza p1 (bootstrap idempotente de infraestructura de datos y manejo de errores del SDK, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `app/src/infrastructure/dynamodb/DynamoOrderRepository.ts` — La pieza p3 (acceso a datos con escrituras condicionales, mapeo de items y traducción de errores del SDK, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `app/src/application/orders/OrderService.ts` — La pieza p4 (reglas de negocio de ordenes y orquestación de casos de uso sobre puertos, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `app/src/infrastructure/http/OrdersController.ts` — La pieza p5 (diseño de endpoints REST y mapeo de errores de dominio a HTTP, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `app/src/application/orders/ListOrders.ts` — La pieza p6 (paginación con cursores opacos y control de costo de lectura, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `app/src/infrastructure/http/OrdersController.ts` — absorbida: fuga de la pieza p3
- [ ] `app/src/server.ts` — absorbida: fuga de la pieza p4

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

## Pruebas de aceptacion y ubicacion de la logica

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

La logica de cada pieza va en su archivo; no la muevas a otro.

## Lo que falta y tenes que completar

### 1. Referencias colgando (3)

Salieron de un analisis estatico del codigo que SI esta en el repo. Cada una rompe la compilacion:

- [ ] `app/src/infrastructure/http/OrdersController.ts` — `Response.status`
      Se invoca `status` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `app/src/infrastructure/http/errorHandler.ts` — `Response.json`
      Se invoca `json` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `app/src/server.ts` — `Response.status`
      Se invoca `status` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

### Presentes (37)

- `app/package.json`
- `app/tsconfig.json`
- `app/src/config/environment.ts`
- `app/src/domain/models/Order.ts`
- `app/src/domain/models/OrderRequests.ts`
- `app/src/domain/models/OrdersPage.ts`
- `app/src/domain/errors/DomainErrors.ts`
- `app/src/domain/ports/OrderRepository.ts`
- `app/src/infrastructure/dynamodb/ensureOrdersTable.ts`
- `app/src/infrastructure/dynamodb/DynamoOrderRepository.ts`
- `app/src/application/orders/OrderService.ts`
- `app/src/infrastructure/http/OrdersController.ts`
- `app/src/application/orders/ListOrders.ts`
- `app/src/acceptance/f1.test.ts`
- `app/src/acceptance/f2.test.ts`
- `app/src/acceptance/f3.test.ts`
- `app/src/domain/ports/OrderUseCases.ts`
- `app/src/infrastructure/dynamodb/TableProvisioningError.ts`
- `app/src/infrastructure/dynamodb/OrdersTableDefinition.ts`
- `app/src/infrastructure/dynamodb/DynamoDbClients.ts`
- `app/src/infrastructure/http/errorHandler.ts`
- `app/src/app.ts`
- `app/src/server.ts`
- `app/src/main.ts`
- `infra/versions.tf`
- `infra/providers.tf`
- `infra/variables.tf`
- `infra/modules/orders_table/main.tf`
- `infra/modules/orders_table/variables.tf`
- `infra/modules/orders_table/outputs.tf`
- `infra/environments/dev/terraform.tfvars`
- `infra/README.md`
- `infra/main.tf`
- `infra/outputs.tf`
- `docker-compose.yml`
- `infra-local/README.md`
- `infra-local/dynamodb/create-tables.sh`

### Capas del patron declarado

Son las capas que la propuesta arquitectonica plantea, marcadas segun existan hoy en el repo. Orientan donde poner el codigo nuevo; no son una condicion para compilar.

- `app` (presente)
- `app/src` (presente)
- `app/src/config` (presente)
- `app/src/domain/models` (presente)
- `app/src/domain/errors` (presente)
- `app/src/domain/ports` (presente)
- `app/src/application/orders` (presente)
- `app/src/infrastructure/dynamodb` (presente)
- `app/src/infrastructure/http` (presente)
- `app/src/__tests__` (ausente)
- `infra` (presente)
- `infra/.` (ausente)
- `infra/modules/orders_table` (presente)

## Verificacion

```bash
(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders_table init -backend=false && terraform validate && terraform -chdir=modules/orders_table validate) && docker compose config -q
```

El comando tiene que pasar SIN implementar los archivos de la superficie de practica: solo andamiaje.

Ese comando pasando es la definicion de "terminado" para vos.

## Convenciones que tenes que respetar

- Un solo ecosistema: no declares librerias de otro lenguaje ni mezcles gestores de paquetes.
- Toda libreria que uses tiene que estar declarada en el manifiesto de dependencias.
- Todo import declarado tiene que usarse; todo tipo usado tiene que existir o venir de una dependencia declarada.
- Cada componente vive en su carpeta: instala y compila dentro de ella, y no muevas archivos entre componentes.
- Respeta los contratos entre componentes (endpoints, topics) tal como estan declarados en el mapa de componentes.
- El patron es **arquitectura hexagonal por puertos y adaptadores, con dominio y casos de uso aislados, adaptador HTTP Express, persistencia DynamoDB y composición de dependencias en el arranque**: los contratos (interfaces, puertos) los define la capa interna y los implementa la externa, nunca al revés.
- Los archivos que crees llevan implementacion real, no stubs: sin `TODO`, sin cuerpos vacios, sin `// getters y setters`.

## Contexto del candidato

Sirve para calibrar el nivel del codigo, no para resolver las fases.

- Perfil: Chapter Backend, Especialidad Desarrollador, Tecnología Node, Advanced L2
- Brecha que el reto ataca: CRUD de ordenes en DynamoDB expuesto por una API REST
- Mision: Persistir y consultar ordenes

---

*Generado por Challenge Generator — Pragma. `README.md` tiene el enunciado completo del reto para la persona. `PROMPT_MEJORA.md` es la variante para pegar en un chat, si se prefiere ese flujo.*
