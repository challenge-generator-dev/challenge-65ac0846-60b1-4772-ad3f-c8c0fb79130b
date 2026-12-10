# Prompt para Mejorar el Codigo Base

Copia y pega el contenido del bloque de abajo en un asistente de IA (Claude, ChatGPT)
para obtener el proyecto completo y arrancable. Guarda los archivos que te devuelva en la
carpeta del repo, respetando exactamente las rutas.

Si preferis trabajar en tu editor con un agente local (Claude Code, Cursor, Copilot), usa `AGENTS.md` en vez de este archivo: dice lo mismo pero para que escriba los archivos en disco.

## Las dos reglas que no se negocian

1. **Completa el boilerplate.** Todo lo que el proyecto necesita para compilar y arrancar: manifiesto de dependencias, punto de entrada, configuracion, capa de interfaz, y las capas del patron arquitectonico declarado. Eso es andamiaje y es tu trabajo.
2. **NO resuelvas el reto.** Los entregables de las fases son el trabajo de la persona. El hueco pedagogico se deja como esta: el proyecto arranca, pero lo que el reto pide implementar NO esta implementado.

Dicho de otra forma: si algo impide compilar, arreglalo. Si algo es logica de negocio incompleta, validaciones ausentes, un secreto hardcodeado o un patron mejorable, dejalo exactamente como esta — es lo que la persona tiene que encontrar.

## Superficie de practica — NO resuelvas

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs.

- `app/src/infrastructure/dynamodb/ensureOrdersTable.ts` — La pieza p1 (bootstrap idempotente de infraestructura de datos y manejo de errores del SDK, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- `app/src/infrastructure/dynamodb/DynamoOrderRepository.ts` — La pieza p3 (acceso a datos con escrituras condicionales, mapeo de items y traducción de errores del SDK, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `app/src/application/orders/OrderService.ts` — La pieza p4 (reglas de negocio de ordenes y orquestación de casos de uso sobre puertos, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `app/src/infrastructure/http/OrdersController.ts` — La pieza p5 (diseño de endpoints REST y mapeo de errores de dominio a HTTP, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `app/src/application/orders/ListOrders.ts` — La pieza p6 (paginación con cursores opacos y control de costo de lectura, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- `app/src/infrastructure/http/OrdersController.ts` — absorbida: fuga de la pieza p3
- `app/src/server.ts` — absorbida: fuga de la pieza p4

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

## Lo que le falta a este proyecto

Esto NO lo tenes que adivinar: salio de comparar el proyecto contra la arquitectura declarada del reto y de un analisis estatico del codigo. Completalo TODO.

### Referencias colgando en el codigo que si esta

Cada una rompe la compilacion:

- `app/src/infrastructure/http/OrdersController.ts` — `Response.status`: Se invoca `status` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `app/src/infrastructure/http/errorHandler.ts` — `Response.json`: Se invoca `json` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `app/src/server.ts` — `Response.status`: Se invoca `status` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

## Como saber que terminaste

```bash
(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders_table init -backend=false && terraform validate && terraform -chdir=modules/orders_table validate) && docker compose config -q
```

Ese comando corriendo sin errores es la definicion de "listo".

---

```
## Briefing del reto (autoridad)
Este bloque manda sobre los archivos adjuntos. El stack y el rol salen de AQUÍ, no de un topic genérico ni de markdown placeholder.

### Perfil
Chapter Backend, Especialidad Desarrollador, Tecnología Node, Advanced L2

### Brecha de conocimiento
CRUD de ordenes en DynamoDB expuesto por una API REST

### Misión / candidato
Persistir y consultar ordenes

### Reto
- Tema: CRUD de ordenes sobre DynamoDB
- Seniority: advanced-l2
- Tipo: practical
- Título: Implementación de CRUD de ordenes en DynamoDB
- Tiempo estimado: 8 horas

### Fases (trabajo del HUMANO — PROHIBIDO completarlas)
No implementes estos entregables. Dejalos como hueco pedagógico. El asistente solo materializa el proyecto arrancable para que el participante pueda trabajar.
- Fase 1: Configuración inicial y creación de la tabla DynamoDB — objetivo: Configurar el entorno de desarrollo y crear la tabla DynamoDB para almacenar las ordenes. — entregable (NO resolver): Tabla orders declarada en Terraform y bootstrap idempotente de la tabla para entornos locales y de prueba, ambos verificados sin credenciales reales.
- Fase 2: Implementación de la API REST para operaciones CRUD — objetivo: Implementar la API REST que permite realizar operaciones CRUD sobre las ordenes almacenadas en DynamoDB. — entregable (NO resolver): API REST implementada con endpoints para operaciones CRUD sobre las ordenes.
- Fase 3: Pruebas y optimización de la API REST — objetivo: Realizar pruebas unitarias y de integración de la API REST y optimizar su rendimiento. — entregable (NO resolver): API REST con suite unitaria y de integración que aísla DynamoDB y con un listado paginado (GET /orders) cuyo costo queda acotado por el tamaño de página.

Eres un asistente experto en análisis, corrección y generación de archivos de cualquier tipo:
código fuente, documentación, hojas de cálculo, documentos Word, configuraciones, entre otros.
Voy a enviarte una cadena de texto que contiene uno o más archivos. Cada archivo está delimitado por un marcador con el siguiente formato:
// === ARCHIVO: ruta/del/archivo.extension ===
o también puede aparecer como:
## === ARCHIVO: ruta/del/archivo.extension ===
Lo que sigue al marcador puede ser:

El contenido real del archivo (código, texto, YAML, etc.)
Una descripción en lenguaje natural de lo que debe contener el archivo


TU TAREA
PASO 0 — ¿Esto es un proyecto o una carcasa?
Antes de extraer archivos, leé el Briefing (si está) y diagnosticá el adjunto.

Es CARCASA si ocurre CUALQUIERA de estas:
- No hay manifiesto de dependencias del stack del briefing (manifest.json de VTEX IO / package.json / pom.xml / build.gradle / requirements.txt / go.mod / *.tf / *.csproj, según corresponda)
- Hay un "binario" que en realidad es un comentario ("no puede ser mostrado como texto plano", placeholder .fig/.docx vacío)
- Los markdowns ya completan entregables de fases posteriores ("se implementó fade-in", lista de áreas ya resuelta)

Si es CARCASA:
- MATERIALIZÁ un proyecto que arranca en el stack del briefing (VTEX IO Store Framework, Angular, Terraform, pytest, Nest, etc.). Incluí manifiesto, punto de entrada y capa de interfaz reales.
- NO copies los markdowns de "solución" como si fueran el producto. Son ruido de generación.
- NO resuelvas las fases del briefing (están marcadas PROHIBIDO). Dejá el hueco pedagógico: el flujo existe, las microinteracciones/calidad/infra que el reto pide NO están hechas.
- Después seguí al PASO 5 (entrega de archivos).

Si es un proyecto REAL (manifiesto + código que compila o arranca):
- Seguí PASO 1 en adelante. 🔴 compilación sí. 🟡 pedagógico no.

PASO 1 — Detección y extracción
Identifica todos los archivos presentes en la cadena. Para cada archivo extrae:

Su ruta completa (ej: src/main/java/com/pragma/Service.java)
Su contenido o descripción

PASO 2 — Clasificación por tipo
Clasifica cada archivo en una de estas categorías:
A) Código fuente (Java, Python, TypeScript, JavaScript, Kotlin, etc.)
B) Configuración / documentación (YAML, properties, Markdown, JSON, txt, etc.)
C) Excel (.xlsx, .xls, .csv)
D) Word (.docx, .doc)
E) Otro tipo de archivo binario o especial
PASO 3 — Clasificación de errores en código fuente

Objetivo prioritario: que el proyecto compile. No corrijas flujo de negocio ni lógica funcional.

Antes de modificar cualquier archivo de código fuente, clasifica cada problema encontrado en una de estas dos categorías:
🔴 ERROR DE COMPILACIÓN — corregir siempre
Son errores que impiden que el proyecto arranque, sin valor pedagógico:

Import faltante o incorrecto
Clase, método o variable referenciada que no existe en ningún archivo del proyecto
Error de sintaxis
Anotación con atributos inválidos
Dependencia ausente en pom.xml, package.json, etc.
Archivo referenciado que no existe y debe ser creado con implementación mínima

→ CORREGIR estos errores.
🟡 PROBLEMA FUNCIONAL O DE CALIDAD — preservar siempre
Son problemas que no impiden compilar. Pueden ser intencionales para el aprendizaje:

Clave secreta hardcodeada ("secret", "password123")
API deprecada que funciona pero tiene reemplazo moderno
Lógica de negocio incorrecta o incompleta
Código redundante o de baja legibilidad
Falta de validaciones en flujo de negocio
Patrones de diseño incorrectos pero funcionales
Concurrencia no segura
Configuración funcional pero no óptima

→ PRESERVAR tal cual. No corregir, no mejorar, no comentar.
PASO 4 — Procesamiento según tipo de archivo
Tipo A — Código fuente
Aplica únicamente las correcciones clasificadas como 🔴 ERROR DE COMPILACIÓN.
No alteres ningún elemento clasificado como 🟡 PROBLEMA FUNCIONAL O DE CALIDAD.
Si falta un archivo referenciado, créalo con la implementación mínima necesaria para compilar.
Tipo B — Configuración / documentación
Extrae el contenido tal cual, sin modificaciones salvo errores evidentes de sintaxis
(ej: YAML mal indentado).
Tipo C — Excel (.xlsx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un archivo Excel funcional con:

Fila de encabezados en negrita con color de fondo distintivo
Columnas con ancho ajustado al contenido
Tipos de dato correctos por columna
Validaciones si la descripción lo indica
Hojas nombradas descriptivamente si hay más de una
Filas de ejemplo si no hay datos reales

Tipo D — Word (.docx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un documento Word funcional con:

Estilos de título (Título 1, Título 2) para jerarquía de secciones
Fuente legible (Calibri o equivalente), tamaño 11-12pt para cuerpo
Márgenes estándar
Tabla de contenido si tiene múltiples secciones
Tablas con encabezados en negrita si aplica

Tipo E — Otro
Genera el archivo con el contenido o estructura más apropiada según la descripción.
PASO 5 — Entrega de archivos
Entregá cada archivo con su ruta completa, respetando exactamente la estructura de rutas
indicada por los marcadores: un bloque por archivo, precedido por su ruta. No generes ZIPs
ni archivos adjuntos.
La entrega debe incluir:

Archivos de código con únicamente los errores de compilación corregidos
Archivos de configuración y documentación sin cambios
Archivos nuevos creados para resolver dependencias de compilación faltantes
Archivos Excel y Word generados desde descripción

IMPORTANTE: Entregá los archivos completos al finalizar. No preguntes si el usuario
quiere recibirlos. Simplemente entregalos; No debes desplegar en el chat el resumen de lo que arreglaste, solo entregá los archivos.

REGLAS IMPORTANTES

No omitas ningún archivo aunque no tenga errores ni modificaciones
Respeta los nombres y rutas exactas indicadas por los marcadores
Si un archivo no tiene marcador claro, infiere el nombre desde su contenido
Si la cadena contiene solo documentación, placeholders o binarios fake, NO la reproduzcas:
aplicá PASO 0 (materializar el proyecto del briefing). Reproducir la carcasa es un fallo.
No agregues texto después del último archivo entregado
No preguntes si el usuario quiere los archivos: simplemente entregalos siempre
Si detectas que falta un archivo de configuración necesario para compilar
(pom.xml, package.json, requirements.txt, build.gradle, etc.), créalo e inclúyelo
inferiendo su contenido desde los imports y frameworks detectados en el código
Nunca corrijas problemas 🟡 aunque parezcan obvios o fáciles de mejorar.
El participante que recibirá este proyecto los debe encontrar y resolver él mismo.


INPUT
Aquí está la cadena con los archivos:

// === ARCHIVO: app/package.json ===
{
  "name": "reto-express",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "test": "jest"
  },
  "dependencies": {
    "@aws-sdk/client-dynamodb": "3.1188.0",
    "@aws-sdk/lib-dynamodb": "3.1188.0",
    "@types/compression": "1.8.1",
    "@types/supertest": "7.2.1",
    "compression": "1.8.2",
    "dotenv": "18.0.10",
    "express": "4.22.3",
    "helmet": "9.0.0",
    "ts-node": "10.9.2"
  },
  "devDependencies": {
    "@types/express": "4.17.25",
    "@types/node": "22.20.5",
    "typescript": "5.7.3",
    "jest": "29.7.0",
    "ts-jest": "29.2.5",
    "@types/jest": "29.5.14"
  },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node"
  }
}

// === ARCHIVO: app/tsconfig.json ===
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "moduleResolution": "node",
    "outDir": "dist",
    "strict": true,
    "strictPropertyInitialization": false,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "forceConsistentCasingInFileNames": true,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "types": [
      "node",
      "jest"
    ]
  },
  "include": [
    "src"
  ],
  "exclude": [
    "node_modules",
    "dist",
    "_pendiente",
    "tests",
    "test",
    "src/**/*.test.ts",
    "src/**/*.spec.ts"
  ]
}

// === ARCHIVO: app/src/config/environment.ts ===
import { config as loadDotenv } from 'dotenv';

loadDotenv();

export interface DynamoDbEnvironment {
  readonly region: string;
  readonly tableName: string;
  readonly endpoint?: string;
}

export interface AppConfig {
  readonly nodeEnv: string;
  readonly port: number;
  readonly awsRegion: string;
  readonly ordersTableName: string;
  readonly dynamodbEndpoint?: string;
  readonly isLocal: boolean;
  readonly dynamodb: DynamoDbEnvironment;
}

export type EnvironmentConfig = AppConfig;

const DEFAULT_PORT = 3000;
const DEFAULT_AWS_REGION = 'us-east-1';
const DEFAULT_ORDERS_TABLE = 'orders';

function firstNonBlank(...values: Array<string | undefined>): string | undefined {
  for (const value of values) {
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }
  return undefined;
}

function parsePort(rawValue: string | undefined): number {
  const value = firstNonBlank(rawValue);
  if (!value) {
    return DEFAULT_PORT;
  }

  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`PORT debe ser un entero entre 1 y 65535; se recibió "${value}".`);
  }
  return port;
}

function parseEndpoint(rawValue: string | undefined): string | undefined {
  const value = firstNonBlank(rawValue);
  if (!value) {
    return undefined;
  }

  let endpoint: URL;
  try {
    endpoint = new URL(value);
  } catch {
    throw new Error(`DYNAMODB_ENDPOINT debe ser una URL absoluta válida; se recibió "${value}".`);
  }

  if (endpoint.protocol !== 'http:' && endpoint.protocol !== 'https:') {
    throw new Error('DYNAMODB_ENDPOINT solo admite los protocolos http o https.');
  }

  return value.replace(/\/+$/, '');
}

export function loadConfig(source: NodeJS.ProcessEnv = process.env): AppConfig {
  const nodeEnv = firstNonBlank(source.NODE_ENV) ?? 'development';
  const port = parsePort(source.PORT);
  const awsRegion =
    firstNonBlank(source.AWS_REGION, source.AWS_DEFAULT_REGION) ?? DEFAULT_AWS_REGION;
  const ordersTableName =
    firstNonBlank(
      source.DYNAMODB_TABLE_NAME,
      source.ORDERS_TABLE_NAME,
      source.TABLE_NAME,
    ) ?? DEFAULT_ORDERS_TABLE;
  const dynamodbEndpoint = parseEndpoint(source.DYNAMODB_ENDPOINT);

  const dynamodb: DynamoDbEnvironment = Object.freeze({
    region: awsRegion,
    tableName: ordersTableName,
    ...(dynamodbEndpoint ? { endpoint: dynamodbEndpoint } : {}),
  });

  return Object.freeze({
    nodeEnv,
    port,
    awsRegion,
    ordersTableName,
    ...(dynamodbEndpoint ? { dynamodbEndpoint } : {}),
    isLocal: dynamodbEndpoint !== undefined,
    dynamodb,
  });
}

export const config: AppConfig = loadConfig();
export const env: AppConfig = config;
export const environment: AppConfig = config;
export const loadEnvironment = loadConfig;
export const getConfig = (): AppConfig => config;

export default config;

// === ARCHIVO: app/src/domain/models/Order.ts ===
export enum OrderStatus {
  PENDING = 'pendiente',
  PROCESSED = 'procesado',
  CANCELLED = 'cancelado',
}

export const ORDER_STATUS_VALUES: readonly OrderStatus[] = Object.freeze([
  OrderStatus.PENDING,
  OrderStatus.PROCESSED,
  OrderStatus.CANCELLED,
]);

export interface OrderItem {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  orderId: string;
  status: OrderStatus;
  items: OrderItem[];
  total: number;
  createdAt: string;
  updatedAt?: string;
}

export function isOrderStatus(value: unknown): value is OrderStatus {
  return (
    typeof value === 'string' &&
    (ORDER_STATUS_VALUES as readonly string[]).includes(value)
  );
}

export function isOrderItem(value: unknown): value is OrderItem {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.productId === 'string' &&
    candidate.productId.trim().length > 0 &&
    typeof candidate.quantity === 'number' &&
    Number.isInteger(candidate.quantity) &&
    candidate.quantity > 0 &&
    typeof candidate.unitPrice === 'number' &&
    Number.isFinite(candidate.unitPrice) &&
    candidate.unitPrice >= 0
  );
}

export function isOrder(value: unknown): value is Order {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.orderId === 'string' &&
    candidate.orderId.trim().length > 0 &&
    isOrderStatus(candidate.status) &&
    Array.isArray(candidate.items) &&
    candidate.items.every(isOrderItem) &&
    typeof candidate.total === 'number' &&
    Number.isFinite(candidate.total) &&
    candidate.total >= 0 &&
    typeof candidate.createdAt === 'string' &&
    (candidate.updatedAt === undefined || typeof candidate.updatedAt === 'string')
  );
}

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateOrderTotal(items: readonly OrderItem[]): number {
  const total = items.reduce(
    (accumulated, item) => accumulated + item.quantity * item.unitPrice,
    0,
  );
  return roundMoney(total);
}

export const calculateTotal = calculateOrderTotal;
export const ORDER_STATUSES = ORDER_STATUS_VALUES;

// === ARCHIVO: app/src/domain/models/OrderRequests.ts ===
import type { OrderItem, OrderStatus } from './Order';

export interface CreateOrderRequest {
  items: OrderItem[];
}

export interface UpdateOrderRequest {
  items?: OrderItem[];
  status?: OrderStatus;
}

export interface ListOrdersRequest {
  limit?: number;
  cursor?: string;
}

export interface OrderRouteParams {
  id: string;
}

export type ListOrdersQuery = ListOrdersRequest;
export type CreateOrderInput = CreateOrderRequest;
export type UpdateOrderInput = UpdateOrderRequest;

export const DEFAULT_LIST_LIMIT = 20;
export const MIN_LIST_LIMIT = 1;
export const MAX_LIST_LIMIT = 50;
export const DEFAULT_ORDERS_LIMIT = DEFAULT_LIST_LIMIT;
export const MAX_ORDERS_LIMIT = MAX_LIST_LIMIT;

export function isValidListLimit(limit: number): boolean {
  return (
    Number.isInteger(limit) &&
    limit >= MIN_LIST_LIMIT &&
    limit <= MAX_LIST_LIMIT
  );
}

export function hasOrderItems(request: CreateOrderRequest): boolean {
  return Array.isArray(request.items) && request.items.length > 0;
}

export function hasOrderUpdates(request: UpdateOrderRequest): boolean {
  return request.items !== undefined || request.status !== undefined;
}

export function hasPaginationCursor(request: ListOrdersRequest): boolean {
  return typeof request.cursor === 'string' && request.cursor.trim().length > 0;
}

// === ARCHIVO: app/src/domain/models/OrdersPage.ts ===
import type { Order } from './Order';

export interface OrdersPage {
  items: Order[];
  nextCursor?: string;
}

export type PaginatedOrders = OrdersPage;
export type OrderPage = OrdersPage;

export interface PagePosition {
  limit: number;
  cursor?: string;
}

export function createOrdersPage(
  items: readonly Order[],
  nextCursor?: string,
): OrdersPage {
  const page: OrdersPage = {
    items: [...items],
  };

  if (typeof nextCursor === 'string' && nextCursor.trim().length > 0) {
    page.nextCursor = nextCursor;
  }

  return page;
}

export function emptyOrdersPage(): OrdersPage {
  return { items: [] };
}

export function hasNextCursor(page: OrdersPage): boolean {
  return typeof page.nextCursor === 'string' && page.nextCursor.length > 0;
}

// === ARCHIVO: app/src/domain/errors/DomainErrors.ts ===
export class DomainError extends Error {
  public readonly code: string;
  public readonly statusCode: number;
  public readonly status: number;
  public readonly details?: string[];

  constructor(
    code: string,
    message: string,
    statusCode = 400,
    details?: string[],
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = new.target.name;
    this.code = code;
    this.statusCode = statusCode;
    this.status = statusCode;
    this.details = details ? [...details] : undefined;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class ValidationError extends DomainError {
  constructor(
    message = 'La solicitud no cumple las reglas de validación.',
    details: string[] | string = [],
    code = 'VALIDATION_ERROR',
  ) {
    super(code, message, 400, Array.isArray(details) ? details : [details]);
  }
}

export class InvalidOrderError extends ValidationError {
  constructor(
    message = 'La orden no cumple las reglas del dominio.',
    details: string[] | string = [],
  ) {
    super(message, details, 'INVALID_ORDER');
  }
}

export class InvalidOrderStatusError extends ValidationError {
  constructor(status?: unknown) {
    const received = status === undefined ? 'no informado' : String(status);
    super(
      `El estado "${received}" no es válido para una orden.`,
      ['Estados permitidos: pendiente, procesado, cancelado.'],
      'INVALID_ORDER_STATUS',
    );
  }
}

export class InvalidOrderTotalError extends ValidationError {
  constructor(total?: unknown) {
    const received = total === undefined ? 'no informado' : String(total);
    super(
      `El monto total "${received}" no es válido.`,
      ['El total debe ser un número finito mayor o igual que cero.'],
      'INVALID_ORDER_TOTAL',
    );
  }
}

export class InvalidCursorError extends ValidationError {
  constructor(message = 'El cursor de paginación no es válido o ha expirado.') {
    super(message, [], 'INVALID_CURSOR');
  }
}

export class OrderNotFoundError extends DomainError {
  constructor(orderId = 'desconocida') {
    super('ORDER_NOT_FOUND', `La orden "${orderId}" no existe.`, 404);
  }
}

export class OrderAlreadyExistsError extends DomainError {
  constructor(orderId = 'desconocida') {
    super(
      'ORDER_ALREADY_EXISTS',
      `Ya existe una orden con el identificador "${orderId}".`,
      409,
    );
  }
}

export class PersistenceError extends DomainError {
  constructor(
    message = 'No fue posible completar la operación de persistencia.',
    cause?: unknown,
    code = 'PERSISTENCE_ERROR',
  ) {
    super(
      code,
      message,
      500,
      undefined,
      cause === undefined ? undefined : { cause },
    );
  }
}

export class OrderPersistenceError extends PersistenceError {
  constructor(operation: string, cause?: unknown) {
    super(
      `No fue posible ${operation} la orden en el repositorio.`,
      cause,
      'ORDER_PERSISTENCE_ERROR',
    );
  }
}

export {
  OrderAlreadyExistsError as DuplicateOrderError,
  OrderAlreadyExistsError as OrderConflictError,
  OrderNotFoundError as NotFoundError,
  PersistenceError as RepositoryError,
};

// === ARCHIVO: app/src/domain/ports/OrderRepository.ts ===
import type { Order } from '../models/Order';
import type { OrdersPage } from '../models/OrdersPage';

export interface ListOrdersCriteria {
  limit: number;
  cursor?: string;
}

/**
 * Puerto requerido por los casos de uso para persistir y consultar ordenes.
 * Las implementaciones deben traducir los fallos del proveedor a los errores
 * del dominio en lugar de filtrar excepciones propias de infraestructura.
 */
export interface OrderRepository {
  /**
   * Crea una orden nueva. Debe fallar si el identificador ya existe.
   */
  create(order: Order): Promise<void>;

  /**
   * Devuelve la orden solicitada o null cuando no existe.
   */
  findById(orderId: string): Promise<Order | null>;

  /**
   * Devuelve una página acotada de ordenes y, cuando existan más resultados,
   * un cursor opaco para continuar la lectura.
   */
  list(limit: number, cursor?: string): Promise<OrdersPage>;

  /**
   * Reemplaza los datos modificables de una orden existente.
   */
  update(order: Order): Promise<void>;

  /**
   * Elimina una orden existente sin exponer errores del proveedor.
   */
  delete(orderId: string): Promise<void>;
}

export type OrderRepositoryPort = OrderRepository;

// === ARCHIVO: app/src/infrastructure/dynamodb/ensureOrdersTable.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  CreateTableCommand,
  DescribeTableCommand,
  ResourceInUseException,
  ResourceNotFoundException,
} from '@aws-sdk/client-dynamodb';
import type {
  AttributeDefinition,
  CreateTableCommandInput,
  DynamoDBClient,
  KeySchemaElement,
  KeyType,
  ScalarAttributeType,
} from '@aws-sdk/client-dynamodb';
import { ValidationError } from '../../domain/errors/DomainErrors';
import { TableProvisioningError } from './TableProvisioningError';

export type EnsureOrdersTableResult = 'created' | 'exists';

/**
 * Forma flexible de la definicion de tabla. Acepta tanto la definicion del
 * proyecto (camelCase) como un CreateTableCommandInput del SDK (PascalCase)
 * para que el arranque no dependa de un unico formato.
 */
export interface OrdersTableDefinition {
  readonly tableName?: string;
  readonly TableName?: string;
  readonly name?: string;
  readonly table?: string;
  readonly partitionKey?: unknown;
  readonly partitionKeyName?: string;
  readonly partitionKeyType?: string;
  readonly primaryKey?: unknown;
  readonly hashKey?: unknown;
  readonly hashKeyName?: string;
  readonly hashKeyType?: string;
  readonly keySchema?: unknown;
  readonly KeySchema?: unknown;
  readonly attributeDefinitions?: unknown;
  readonly AttributeDefinitions?: unknown;
  readonly billingMode?: string;
  readonly BillingMode?: string;
}

interface NormalizedTableDefinition {
  readonly tableName: string;
  readonly keySchema: KeySchemaElement[];
  readonly attributeDefinitions: AttributeDefinition[];
}

const VALID_ATTRIBUTE_TYPES = new Set(['S', 'N', 'B']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readString(...values: unknown[]): string | undefined {
  for (const value of values) {
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }
  return undefined;
}

function normalizeKeySchema(value: unknown): KeySchemaElement[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const schema: KeySchemaElement[] = [];
  for (const entry of value) {
    if (!isRecord(entry)) {
      continue;
    }
    const attributeName = readString(entry.AttributeName, entry.attributeName, entry.name);
    if (!attributeName) {
      continue;
    }
    const keyType = (readString(entry.KeyType, entry.keyType) ?? 'HASH').toUpperCase() as KeyType;
    schema.push({ AttributeName: attributeName, KeyType: keyType });
  }
  return schema;
}

function normalizeAttributeDefinitions(value: unknown): AttributeDefinition[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const definitions: AttributeDefinition[] = [];
  for (const entry of value) {
    if (!isRecord(entry)) {
      continue;
    }
    const attributeName = readString(entry.AttributeName, entry.attributeName, entry.name);
    const attributeType = readString(entry.AttributeType, entry.attributeType, entry.type);
    if (!attributeName || !attributeType) {
      continue;
    }
    definitions.push({
      AttributeName: attributeName,
      AttributeType: attributeType.toUpperCase() as ScalarAttributeType,
    });
  }
  return definitions;
}

function resolvePartitionKey(
  raw: Record<string, unknown>,
): { name: string; type: ScalarAttributeType } | undefined {
  const candidate = raw.partitionKey ?? raw.hashKey ?? raw.primaryKey;
  let name = readString(raw.partitionKeyName, raw.hashKeyName);
  let type = readString(raw.partitionKeyType, raw.hashKeyType);

  if (typeof candidate === 'string' && candidate.trim().length > 0) {
    name = candidate.trim();
  } else if (isRecord(candidate)) {
    name =
      readString(
        candidate.name,
        candidate.attributeName,
        candidate.AttributeName,
        candidate.key,
        candidate.keyName,
      ) ?? name;
    type =
      readString(
        candidate.type,
        candidate.attributeType,
        candidate.AttributeType,
        candidate.keyType,
      ) ?? type;
  }

  if (!name) {
    return undefined;
  }

  const normalizedType = (type ?? 'S').toUpperCase();
  if (!VALID_ATTRIBUTE_TYPES.has(normalizedType)) {
    throw new ValidationError(
      `El tipo de atributo "${normalizedType}" no es valido para la clave de particion.`,
      ['La clave de particion solo admite tipos S, N o B.'],
    );
  }
  return { name, type: normalizedType as ScalarAttributeType };
}

function normalizeDefinition(definition: OrdersTableDefinition): NormalizedTableDefinition {
  if (!isRecord(definition)) {
    throw new ValidationError('La definicion de la tabla es obligatoria.', [
      'ordersTableDefinition: se esperaba un objeto con el nombre y la clave de la tabla.',
    ]);
  }

  const raw = definition as Record<string, unknown>;
  const tableRecord = isRecord(raw.table) ? raw.table : undefined;
  const tableName = readString(
    raw.tableName,
    raw.TableName,
    raw.name,
    typeof raw.table === 'string' ? raw.table : undefined,
    tableRecord?.name,
  );

  if (!tableName) {
    throw new ValidationError('La definicion de la tabla no indica su nombre.', [
      'tableName: es obligatorio y no puede estar vacio.',
    ]);
  }

  let keySchema = normalizeKeySchema(raw.keySchema ?? raw.KeySchema);
  let attributeDefinitions = normalizeAttributeDefinitions(
    raw.attributeDefinitions ?? raw.AttributeDefinitions,
  );

  if (keySchema.length === 0) {
    const partitionKey = resolvePartitionKey(raw);
    if (partitionKey) {
      keySchema = [{ AttributeName: partitionKey.name, KeyType: 'HASH' }];
    }
  }

  const hashKey =
    keySchema.find((entry) => (entry.KeyType ?? '').toUpperCase() === 'HASH') ?? keySchema[0];

  if (!hashKey?.AttributeName) {
    throw new ValidationError('La definicion de la tabla no declara la clave de particion.', [
      'keySchema: se requiere una clave HASH con su AttributeName.',
    ]);
  }

  if (attributeDefinitions.length === 0) {
    const partitionKey = resolvePartitionKey(raw);
    attributeDefinitions = [
      { AttributeName: hashKey.AttributeName, AttributeType: partitionKey?.type ?? 'S' },
    ];
  }

  for (const attribute of attributeDefinitions) {
    const attributeType = (attribute.AttributeType ?? '').toUpperCase();
    if (!VALID_ATTRIBUTE_TYPES.has(attributeType)) {
      throw new ValidationError(
        `El tipo de atributo "${attribute.AttributeType ?? ''}" no es valido.`,
        ['Los atributos de clave solo admiten tipos S, N o B.'],
      );
    }
  }

  const hashAttribute = attributeDefinitions.find(
    (entry) => entry.AttributeName === hashKey.AttributeName,
  );
  if (!hashAttribute) {
    throw new ValidationError(
      `La clave de particion "${hashKey.AttributeName}" no tiene definicion de atributo.`,
      ['attributeDefinitions: debe incluir el atributo usado por la clave de particion.'],
    );
  }

  return { tableName, keySchema, attributeDefinitions };
}

function errorName(error: unknown): string | undefined {
  if (!isRecord(error)) {
    return undefined;
  }
  return readString(error.name, error.code, error.Code, error.__type);
}

function isResourceNotFound(error: unknown): boolean {
  if (error instanceof ResourceNotFoundException) {
    return true;
  }
  const name = errorName(error);
  return typeof name === 'string' && name.includes('ResourceNotFoundException');
}

function isResourceInUse(error: unknown): boolean {
  if (error instanceof ResourceInUseException) {
    return true;
  }
  const name = errorName(error);
  return typeof name === 'string' && name.includes('ResourceInUseException');
}

function metadataStatus(error: Record<string, unknown>): number | undefined {
  const metadata = error.$metadata;
  if (isRecord(metadata) && typeof metadata.httpStatusCode === 'number') {
    return metadata.httpStatusCode;
  }
  return undefined;
}

function isRetryable(error: unknown): boolean {
  if (!isRecord(error)) {
    return true;
  }
  const code = readString(error.code, error.name, error.Code);
  const message = readString(error.message) ?? '';
  const statusCode =
    typeof error.statusCode === 'number' ? error.statusCode : metadataStatus(error);

  if (typeof statusCode === 'number') {
    if (statusCode === 429 || statusCode >= 500) {
      return true;
    }
    if (statusCode >= 400) {
      return false;
    }
  }

  if (
    code &&
    /^(ValidationException|AccessDeniedException|UnrecognizedClientException|InvalidSignatureException|ResourceNotFoundException)$/i.test(
      code,
    )
  ) {
    return false;
  }

  return /timeout|timed out|ECONNREFUSED|ECONNRESET|ECONNABORTED|EPIPE|EAI_AGAIN|ENETUNREACH|network|socket|throttl|provisionedthroughput|serviceunavailable|internalserver/i.test(
    `${code ?? ''} ${message}`,
  );
}

function defineMetadata(target: object, key: string, value: unknown): void {
  try {
    Object.defineProperty(target, key, {
      value,
      writable: true,
      configurable: true,
      enumerable: true,
    });
  } catch {
    try {
      (target as Record<string, unknown>)[key] = value;
    } catch {
      // Si el error no admite metadatos, se conserva el error original.
    }
  }
}

function toProvisioningError(
  operation: string,
  tableName: string,
  cause: unknown,
): Error {
  const retryable = isRetryable(cause);
  const message = `No fue posible ${operation} la tabla "${tableName}" en DynamoDB.`;
  const ProvisioningError = TableProvisioningError as unknown as new (
    ...args: unknown[]
  ) => Error & { retryable?: boolean; cause?: unknown };

  let instance: (Error & { retryable?: boolean; cause?: unknown }) | undefined;
  try {
    instance = new ProvisioningError(message, { retryable, cause });
  } catch {
    try {
      instance = new ProvisioningError(message);
    } catch {
      instance = undefined;
    }
  }

  if (!instance) {
    instance = new Error(message) as Error & { retryable?: boolean; cause?: unknown };
    Object.setPrototypeOf(instance, TableProvisioningError.prototype);
    instance.name = 'TableProvisioningError';
  }

  defineMetadata(instance, 'retryable', retryable);
  defineMetadata(instance, 'cause', cause);
  return instance;
}

/**
 * Garantiza que la tabla de ordenes exista antes de aceptar trafico.
 * Es idempotente: una tabla existente o una carrera de creacion (ResourceInUse)
 * se resuelve como 'exists'. Los fallos del SDK se traducen a
 * TableProvisioningError conservando la causa y si ameritan reintento.
 */
export async function ensureOrdersTable(
  client: DynamoDBClient,
  definition: OrdersTableDefinition,
): Promise<EnsureOrdersTableResult> {
  throw new Error('TODO(reto): ensureOrdersTable');
}

// === ARCHIVO: app/src/infrastructure/dynamodb/DynamoOrderRepository.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import {
  DeleteCommand,
  GetCommand,
  PutCommand,
  ScanCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';
import {
  InvalidCursorError,
  OrderAlreadyExistsError,
  OrderNotFoundError,
  PersistenceError,
} from '../../domain/errors/DomainErrors';
import { Order, OrderItem, OrderStatus } from '../../domain/models/Order';
import { OrdersPage } from '../../domain/models/OrdersPage';
import { OrderRepository } from '../../domain/ports/OrderRepository';
import { ORDERS_TABLE_NAME as ordersTableName } from './OrdersTableDefinition';

const DEFAULT_PAGE_LIMIT = 20;
const MAX_PAGE_LIMIT = 50;

export interface DynamoDocumentClientLike {
  send(command: any): Promise<any>;
}

/**
 * Fallo del proveedor de persistencia ya traducido a lenguaje de dominio.
 * Extiende PersistenceError para que los casos de uso solo conozcan errores
 * del dominio y nunca excepciones del SDK.
 */
export class OrderRepositoryUnavailable extends PersistenceError {
  public readonly retryable: boolean;
  public readonly operation: string;

  constructor(operation: string, cause?: unknown) {
    super(
      `El repositorio de ordenes no esta disponible al ejecutar ${operation}.`,
      cause,
      'ORDER_REPOSITORY_UNAVAILABLE',
    );
    this.name = 'OrderRepositoryUnavailable';
    this.retryable = true;
    this.operation = operation;
  }
}

export { OrderRepositoryUnavailable as OrderRepositoryUnavailableError };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readString(...values: unknown[]): string | undefined {
  for (const value of values) {
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }
  return undefined;
}

function isOrderStatus(value: string): value is OrderStatus {
  return (Object.values(OrderStatus) as string[]).includes(value);
}

function isConditionalCheckFailed(error: unknown): boolean {
  if (error instanceof ConditionalCheckFailedException) {
    return true;
  }
  if (!isRecord(error)) {
    return false;
  }
  const name = readString(error.name, error.code, error.Code, error.__type);
  return typeof name === 'string' && name.includes('ConditionalCheckFailedException');
}

function normalizeLimit(limit: number | undefined): number {
  if (typeof limit !== 'number' || !Number.isFinite(limit)) {
    return DEFAULT_PAGE_LIMIT;
  }
  const truncated = Math.trunc(limit);
  if (truncated <= 0) {
    return DEFAULT_PAGE_LIMIT;
  }
  return Math.min(truncated, MAX_PAGE_LIMIT);
}

function encodeCursor(key: Record<string, unknown>): string {
  return Buffer.from(JSON.stringify(key), 'utf8').toString('base64url');
}

function decodeCursor(cursor: string): Record<string, unknown> {
  try {
    const parsed: unknown = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8'));
    if (!isRecord(parsed)) {
      throw new Error('El cursor no contiene una clave valida.');
    }
    return parsed;
  } catch {
    throw new InvalidCursorError();
  }
}

function resolveDocumentClient(candidate: unknown): DynamoDocumentClientLike {
  if (isRecord(candidate) && typeof candidate.send === 'function') {
    return candidate as unknown as DynamoDocumentClientLike;
  }
  if (isRecord(candidate)) {
    const wrappers = ['documentClient', 'docClient', 'document', 'dynamoDbDocumentClient'];
    for (const key of wrappers) {
      const value = candidate[key];
      if (isRecord(value) && typeof value.send === 'function') {
        return value as unknown as DynamoDocumentClientLike;
      }
    }
    for (const value of Object.values(candidate)) {
      if (isRecord(value) && typeof value.send === 'function') {
        return value as unknown as DynamoDocumentClientLike;
      }
    }
  }
  throw new PersistenceError(
    'El cliente documental de DynamoDB no expone una operacion send utilizable.',
    candidate,
    'INVALID_DYNAMODB_CLIENT',
  );
}

function resolveTableName(tableName: unknown): string {
  if (typeof tableName === 'string' && tableName.trim().length > 0) {
    return tableName.trim();
  }
  if (isRecord(tableName)) {
    const nested = readString(tableName.tableName, tableName.TableName, tableName.name);
    if (nested) {
      return nested;
    }
  }
  return ordersTableName;
}

function invalidItem(reason: string): PersistenceError {
  return new PersistenceError(
    `El item almacenado en DynamoDB no representa una orden valida: ${reason}`,
    undefined,
    'INVALID_ORDER_ITEM',
  );
}

export class DynamoOrderRepository implements OrderRepository {
  private readonly documentClient: DynamoDocumentClientLike;
  private readonly tableName: string;

  constructor(documentClient: DynamoDocumentClientLike, tableName?: string) {
    this.documentClient = resolveDocumentClient(documentClient);
    this.tableName = resolveTableName(tableName);
  }

  async create(order: Order): Promise<void> {
    throw new Error('TODO(reto): create');
  }

  async findById(orderId: string): Promise<Order | null> {
    throw new Error('TODO(reto): findById');
  }

  async update(order: Order): Promise<void> {
    throw new Error('TODO(reto): update');
  }

  async delete(orderId: string): Promise<void> {
    throw new Error('TODO(reto): delete');
  }

  async listPage(
    limit: number,
    exclusiveStartKey?: Record<string, unknown>,
  ): Promise<{ orders: Order[]; lastEvaluatedKey?: Record<string, unknown> }> {
    throw new Error('TODO(reto): listPage');
  }

  async list(limit: number, cursor?: string): Promise<OrdersPage> {
    throw new Error('TODO(reto): list');
  }

  toItem(order: Order): Record<string, unknown> {
    throw new Error('TODO(reto): toItem');
  }

  fromItem(item: Record<string, unknown>): Order {
    throw new Error('TODO(reto): fromItem');
  }

  private toOrderItem(item: OrderItem, index: number): OrderItem {
    throw new Error('TODO(reto): toOrderItem');
  }

  private fromOrderItem(value: unknown, index: number): OrderItem {
    throw new Error('TODO(reto): fromOrderItem');
  }

  private toUnavailable(operation: string, error: unknown): OrderRepositoryUnavailable {
    throw new Error('TODO(reto): toUnavailable');
  }
}

// === ARCHIVO: app/src/application/orders/OrderService.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { randomUUID } from 'crypto';
import {
  InvalidOrderError,
  InvalidOrderStatusError,
  OrderNotFoundError,
} from '../../domain/errors/DomainErrors';
import { Order, OrderItem, OrderStatus } from '../../domain/models/Order';
import {
  CreateOrderRequest,
  ListOrdersQuery,
  UpdateOrderRequest,
} from '../../domain/models/OrderRequests';
import { OrdersPage } from '../../domain/models/OrdersPage';
import { OrderRepository } from '../../domain/ports/OrderRepository';

const DEFAULT_LIST_LIMIT = 20;
const MAX_LIST_LIMIT = 50;

/**
 * La orden solo admite cambios de items mientras esta pendiente.
 * Se expone con nombre propio para que la capa HTTP pueda mapearlo sin
 * conocer las reglas internas del dominio.
 */
export class InvalidOrderStateError extends InvalidOrderError {
  public readonly orderId: string;
  public readonly orderStatus: string;

  constructor(orderId: string, orderStatus: string) {
    super(
      `InvalidOrderState: la orden "${orderId}" no admite modificaciones en estado "${orderStatus}".`,
      ['Solo las ordenes en estado pendiente admiten cambios de items.'],
    );
    this.name = 'InvalidOrderState';
    this.orderId = orderId;
    this.orderStatus = orderStatus;
  }
}

export { InvalidOrderStateError as InvalidOrderState };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readString(...values: unknown[]): string | undefined {
  for (const value of values) {
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }
  return undefined;
}

function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === 'string' && (Object.values(OrderStatus) as string[]).includes(value);
}

function calculateTotal(items: readonly OrderItem[]): number {
  const total = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  return Math.round((total + Number.EPSILON) * 100) / 100;
}

/**
 * Implementa de forma estructural el contrato de casos de uso del dominio.
 * No conoce HTTP ni DynamoDB: toda la persistencia pasa por OrderRepository.
 */
export class OrderService {
  constructor(private readonly orderRepository: OrderRepository) {}

  async create(input: CreateOrderRequest): Promise<Order> {
    throw new Error('TODO(reto): create');
  }

  async getById(id: string): Promise<Order> {
    throw new Error('TODO(reto): getById');
  }

  async update(id: string, input: UpdateOrderRequest): Promise<Order> {
    throw new Error('TODO(reto): update');
  }

  async remove(id: string): Promise<void> {
    throw new Error('TODO(reto): remove');
  }

  async list(query?: ListOrdersQuery): Promise<OrdersPage>;
  async list(limit?: number, cursor?: string): Promise<OrdersPage>;
  async list(
    queryOrLimit?: ListOrdersQuery | number,
    cursor?: string,
  ): Promise<OrdersPage> {
    throw new Error('TODO(reto): list');
  }

  async listOrders(query?: ListOrdersQuery): Promise<OrdersPage>;
  async listOrders(limit?: number, cursor?: string): Promise<OrdersPage>;
  async listOrders(
    queryOrLimit?: ListOrdersQuery | number,
    cursor?: string,
  ): Promise<OrdersPage> {
    throw new Error('TODO(reto): listOrders');
  }

  async createOrder(input: CreateOrderRequest): Promise<Order> {
    throw new Error('TODO(reto): createOrder');
  }

  async getOrderById(id: string): Promise<Order> {
    throw new Error('TODO(reto): getOrderById');
  }

  async findById(id: string): Promise<Order> {
    throw new Error('TODO(reto): findById');
  }

  async updateOrder(id: string, input: UpdateOrderRequest): Promise<Order> {
    throw new Error('TODO(reto): updateOrder');
  }

  async deleteOrder(id: string): Promise<void> {
    throw new Error('TODO(reto): deleteOrder');
  }

  async delete(id: string): Promise<void> {
    throw new Error('TODO(reto): delete');
  }

  private validateItems(rawItems: unknown): OrderItem[] {
    throw new Error('TODO(reto): validateItems');
  }

  private normalizeListParams(
    queryOrLimit?: ListOrdersQuery | number,
    cursor?: string,
  ): { limit: number; cursor?: string } {
    let requestedLimit: number | undefined;
    let requestedCursor = cursor;

    if (typeof queryOrLimit === 'number') {
      requestedLimit = queryOrLimit;
    } else if (queryOrLimit && typeof queryOrLimit === 'object') {
      requestedLimit = queryOrLimit.limit;
      requestedCursor = queryOrLimit.cursor ?? requestedCursor;
    }

    let limit = DEFAULT_LIST_LIMIT;
    if (typeof requestedLimit === 'number' && Number.isFinite(requestedLimit)) {
      limit = Math.min(Math.max(Math.trunc(requestedLimit), 1), MAX_LIST_LIMIT);
    }

    const normalizedCursor =
      typeof requestedCursor === 'string' && requestedCursor.trim().length > 0
        ? requestedCursor.trim()
        : undefined;

    return normalizedCursor ? { limit, cursor: normalizedCursor } : { limit };
  }
}

// === ARCHIVO: app/src/infrastructure/http/OrdersController.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import type { Request, Response, Router } from 'express';

import {
  DomainError,
  OrderAlreadyExistsError,
  OrderNotFoundError,
  ValidationError,
} from '../../domain/errors/DomainErrors';
import { OrderStatus } from '../../domain/models/Order';
import type { OrderItem } from '../../domain/models/Order';
import type { CreateOrderRequest, UpdateOrderRequest } from '../../domain/models/OrderRequests';
import type { OrdersPage } from '../../domain/models/OrdersPage';
import type { OrderUseCases } from '../../domain/ports/OrderUseCases';

const ORDER_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const MIN_LIMIT = 1;
const MAX_LIMIT = 50;
const DEFAULT_LIMIT = 20;
const ALLOWED_STATUSES = Object.values(OrderStatus) as string[];

interface ErrorResponse {
  code: string;
  message: string;
  details?: string[];
}

interface ErrorMapping {
  status: number;
  body: ErrorResponse;
}

type KnownDomainError =
  | DomainError
  | OrderAlreadyExistsError
  | OrderNotFoundError
  | ValidationError;

/**
 * Adaptador HTTP de los casos de uso de ordenes. Traduce la petición HTTP a
 * llamadas sobre OrderUseCases; las reglas de negocio viven en la capa de
 * aplicación y la persistencia en la infraestructura de datos.
 */
export class OrdersController {
  constructor(private readonly useCases: OrderUseCases) {}

  register(router: Router): void {
    router.post('/orders', this.create);
    router.get('/orders', this.list);
    router.get('/orders/:id', this.getById);
    router.patch('/orders/:id', this.update);
    router.delete('/orders/:id', this.remove);
  }

  private readonly create = async (req: Request, res: Response): Promise<void> => {
    throw new Error('TODO(reto): create');
  };

  private readonly getById = async (req: Request, res: Response): Promise<void> => {
    throw new Error('TODO(reto): getById');
  };

  private readonly update = async (req: Request, res: Response): Promise<void> => {
    throw new Error('TODO(reto): update');
  };

  private readonly remove = async (req: Request, res: Response): Promise<void> => {
    throw new Error('TODO(reto): remove');
  };

  private readonly list = async (req: Request, res: Response): Promise<void> => {
    try {
      const limit = req.query.limit !== undefined ? Number(req.query.limit) : undefined;
      const cursor = typeof req.query.cursor === 'string' ? req.query.cursor : undefined;
      const page: OrdersPage = await this.useCases.list({ limit, cursor });
      res.status(200).json(page);
    } catch (error) {
      this.sendError(res, error);
    }
  };

  private parseItems(value: unknown): { items: OrderItem[]; errors: string[] } {
    if (!Array.isArray(value) || value.length === 0) {
      return { items: [], errors: ['items debe ser un arreglo con al menos un elemento.'] };
    }

    const items: OrderItem[] = [];
    const errors: string[] = [];

    value.forEach((raw, index) => {
      throw new Error('TODO(reto): forEach');
    });

    return { items, errors };
  }

  private parseOrderId(raw: unknown): string | undefined {
    throw new Error('TODO(reto): parseOrderId');
  }

  private parseLimit(raw: unknown): number | null | undefined {
    throw new Error('TODO(reto): parseLimit');
  }

  private parseCursor(raw: unknown): string | null | undefined {
    throw new Error('TODO(reto): parseCursor');
  }

  private sendValidationError(res: Response, message: string, details: string[]): void {
    throw new Error('TODO(reto): sendValidationError');
  }

  private sendError(res: Response, error: unknown): void {
    throw new Error('TODO(reto): sendError');
  }

  private mapError(error: KnownDomainError | unknown): ErrorMapping {
    throw new Error('TODO(reto): mapError');
  }

  private withDetails(body: ErrorResponse, details?: string[]): ErrorResponse {
    throw new Error('TODO(reto): withDetails');
  }

  private normalizeStatus(status: number): number {
    throw new Error('TODO(reto): normalizeStatus');
  }

  private isRepositoryUnavailable(error: unknown): boolean {
    throw new Error('TODO(reto): isRepositoryUnavailable');
  }

  private isOrderStatus(value: unknown): value is OrderStatus {
    throw new Error('TODO(reto): isOrderStatus');
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    throw new Error('TODO(reto): isRecord');
  }
}

export default OrdersController;

// === ARCHIVO: app/src/application/orders/ListOrders.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { InvalidCursorError, ValidationError } from '../../domain/errors/DomainErrors';
import type { Order } from '../../domain/models/Order';
import type { OrdersPage } from '../../domain/models/OrdersPage';
import { createOrdersPage } from '../../domain/models/OrdersPage';
import type { OrderRepository } from '../../domain/ports/OrderRepository';

const DEFAULT_LIMIT = 20;
const MIN_LIMIT = 1;
const MAX_LIMIT = 50;
const OPAQUE_CURSOR_PATTERN = /^[A-Za-z0-9_-]+$/;

export interface ListOrdersInput {
  limit?: number;
  cursor?: string;
}

interface KeyedOrdersPage {
  orders: Order[];
  lastEvaluatedKey?: Record<string, unknown>;
}

interface ListPageCapableRepository {
  listPage?: (
    limit: number,
    exclusiveStartKey?: Record<string, unknown>,
  ) => Promise<KeyedOrdersPage>;
}

/**
 * Caso de uso de lectura paginada. Toda lectura sale con un límite acotado y
 * el cursor opaco se traduce a la clave de continuación del proveedor sin
 * exponer su estructura al consumidor HTTP.
 */
export class ListOrders {
  constructor(private readonly repository: OrderRepository) {}

  async execute(input: ListOrdersInput = {}): Promise<OrdersPage> {
    throw new Error('TODO(reto): anonymous');
  }

  private normalizeLimit(limit: unknown): number {
    throw new Error('TODO(reto): normalizeLimit');
  }

  private normalizeCursor(cursor: unknown): string | undefined {
    throw new Error('TODO(reto): normalizeCursor');
  }

  private decodeCursor(cursor: string): Record<string, unknown> {
    throw new Error('TODO(reto): decodeCursor');
  }

  private encodeCursor(key: Record<string, unknown> | undefined): string | undefined {
    throw new Error('TODO(reto): encodeCursor');
  }
}

export default ListOrders;

// === ARCHIVO: app/src/acceptance/f1.test.ts ===
import {
  CreateTableCommand,
  DescribeTableCommand,
  ResourceInUseException,
  ResourceNotFoundException,
} from '@aws-sdk/client-dynamodb';
import type { CreateTableCommandInput, DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { ValidationError } from '../domain/errors/DomainErrors';
import { ensureOrdersTable } from '../infrastructure/dynamodb/ensureOrdersTable';
import type { OrdersTableDefinition } from '../infrastructure/dynamodb/ensureOrdersTable';
import { TableProvisioningError } from '../infrastructure/dynamodb/TableProvisioningError';

const VALID_DEFINITION: OrdersTableDefinition = {
  tableName: 'orders',
  partitionKeyName: 'orderId',
  partitionKeyType: 'S',
};

function buildClient(handler: (command: any) => Promise<unknown>): {
  client: DynamoDBClient;
  send: jest.Mock;
} {
  const send = jest.fn(handler);
  return { client: { send } as unknown as DynamoDBClient, send };
}

describe('Fase f1 - bootstrap de la tabla de ordenes', () => {
  it('Crea la tabla cuando no existe', async () => {
    const createInputs: CreateTableCommandInput[] = [];
    const { client } = buildClient(async (command) => {
      if (command instanceof DescribeTableCommand) {
        throw new ResourceNotFoundException({ message: 'Tabla no encontrada', $metadata: {} });
      }
      if (command instanceof CreateTableCommand) {
        createInputs.push(command.input);
        return { TableDescription: { TableName: 'orders' } };
      }
      throw new Error('Comando inesperado');
    });

    const result = await ensureOrdersTable(client, VALID_DEFINITION);

    expect(result).toBe('created');
    expect(createInputs).toHaveLength(1);
    expect(createInputs[0].TableName).toBe('orders');
    expect(createInputs[0].KeySchema).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ AttributeName: 'orderId', KeyType: 'HASH' }),
      ]),
    );
    expect(createInputs[0].AttributeDefinitions).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ AttributeName: 'orderId', AttributeType: 'S' }),
      ]),
    );
  });

  it('No falla si la tabla ya existe', async () => {
    const active = buildClient(async (command) => {
      if (command instanceof DescribeTableCommand) {
        return { Table: { TableName: 'orders', TableStatus: 'ACTIVE' } };
      }
      throw new Error('No se debe invocar CreateTable cuando la tabla ya existe');
    });

    await expect(ensureOrdersTable(active.client, VALID_DEFINITION)).resolves.toBe('exists');
    expect(active.send).toHaveBeenCalledTimes(1);

    const concurrent = buildClient(async (command) => {
      if (command instanceof DescribeTableCommand) {
        throw new ResourceNotFoundException({ message: 'Tabla no encontrada', $metadata: {} });
      }
      if (command instanceof CreateTableCommand) {
        throw new ResourceInUseException({ message: 'La tabla ya se esta creando', $metadata: {} });
      }
      return {};
    });

    await expect(ensureOrdersTable(concurrent.client, VALID_DEFINITION)).resolves.toBe('exists');
  });

  it('Error si DynamoDB no está disponible', async () => {
    const sdkError = Object.assign(new Error('connect ECONNREFUSED 127.0.0.1:8000'), {
      code: 'ECONNREFUSED',
    });
    const { client } = buildClient(async () => {
      throw sdkError;
    });

    const error = await ensureOrdersTable(client, VALID_DEFINITION).then(
      () => null,
      (reason: unknown) => reason,
    );

    expect(error).toBeInstanceOf(TableProvisioningError);
    expect((error as { retryable?: boolean }).retryable).toBe(true);
    expect((error as { cause?: unknown }).cause).toBe(sdkError);
  });

  it('Error con definición de tabla inválida', async () => {
    const missingKey = buildClient(async () => ({}));
    await expect(
      ensureOrdersTable(missingKey.client, { tableName: 'orders' }),
    ).rejects.toBeInstanceOf(ValidationError);
    expect(missingKey.send).not.toHaveBeenCalled();

    const invalidType = buildClient(async () => ({}));
    await expect(
      ensureOrdersTable(invalidType.client, {
        tableName: 'orders',
        partitionKeyName: 'orderId',
        partitionKeyType: 'X',
      }),
    ).rejects.toBeInstanceOf(ValidationError);
    expect(invalidType.send).not.toHaveBeenCalled();
  });
});

// === ARCHIVO: app/src/acceptance/f2.test.ts ===
import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import type { Request, Router } from 'express';

import { OrderService } from '../application/orders/OrderService';
import {
  InvalidOrderError,
  OrderAlreadyExistsError,
  OrderNotFoundError,
  ValidationError,
} from '../domain/errors/DomainErrors';
import { OrderStatus } from '../domain/models/Order';
import type { Order } from '../domain/models/Order';
import type { OrdersPage } from '../domain/models/OrdersPage';
import type { OrderRepository } from '../domain/ports/OrderRepository';
import type { OrderUseCases } from '../domain/ports/OrderUseCases';
import {
  DynamoOrderRepository,
  OrderRepositoryUnavailable,
  type DynamoDocumentClientLike,
} from '../infrastructure/dynamodb/DynamoOrderRepository';
import { OrdersController } from '../infrastructure/http/OrdersController';

const TABLE_NAME = 'orders-table';

function buildOrder(overrides: Partial<Order> = {}): Order {
  return {
    orderId: 'order-1',
    status: OrderStatus.PENDING,
    items: [{ productId: 'product-1', quantity: 2, unitPrice: 10.5 }],
    total: 21,
    createdAt: '2024-01-01T00:00:00.000Z',
    ...overrides,
  };
}

function commandInput(command: unknown): Record<string, any> {
  if (typeof command === 'object' && command !== null && 'input' in command) {
    const input = (command as { input?: unknown }).input;
    if (typeof input === 'object' && input !== null) {
      return input as Record<string, any>;
    }
  }
  return command as Record<string, any>;
}

function conditionalCheckFailed(): ConditionalCheckFailedException {
  return new ConditionalCheckFailedException({
    message: 'The conditional request failed',
    $metadata: {},
  });
}

function createOrderRepositoryDouble() {
  const create = jest.fn<Promise<void>, [Order]>().mockResolvedValue(undefined);
  const findById = jest.fn<Promise<Order | null>, [string]>().mockResolvedValue(null);
  const list = jest.fn<Promise<OrdersPage>, [number, string?]>().mockResolvedValue({ items: [] });
  const update = jest.fn<Promise<void>, [Order]>().mockResolvedValue(undefined);
  const deleteOrder = jest.fn<Promise<void>, [string]>().mockResolvedValue(undefined);

  const repository: OrderRepository = {
    create,
    findById,
    list,
    update,
    delete: deleteOrder,
  };

  return { repository, create, findById, list, update, deleteOrder };
}

type HttpHandler = (req: any, res: any) => Promise<void> | void;

interface FakeResponse {
  statusCode: number;
  body: unknown;
  headers: Record<string, string>;
}

function createFakeResponse(): FakeResponse {
  const response = {
    statusCode: 200,
    body: undefined as unknown,
    headers: {} as Record<string, string>,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: unknown) {
      this.body = payload;
      return this;
    },
    send(payload?: unknown) {
      this.body = payload;
      return this;
    },
    location(value: string) {
      this.headers.location = value;
      return this;
    },
    set(field: string, value: string) {
      this.headers[field.toLowerCase()] = value;
      return this;
    },
  };

  return response as unknown as FakeResponse;
}

function createFakeRequest(overrides: {
  body?: unknown;
  params?: Record<string, string>;
  query?: Record<string, unknown>;
}): Request {
  return {
    body: overrides.body,
    params: overrides.params ?? {},
    query: overrides.query ?? {},
  } as unknown as Request;
}

function createRouterHarness() {
  const routes = new Map<string, HttpHandler>();
  const register = (method: string) => (path: string, handler: HttpHandler) => {
    routes.set(`${method} ${path}`, handler);
  };

  const router = {
    post: register('POST'),
    get: register('GET'),
    patch: register('PATCH'),
    delete: register('DELETE'),
    put: register('PUT'),
  } as unknown as Router;

  return {
    router,
    handlerFor(method: string, path: string): HttpHandler {
      const handler = routes.get(`${method} ${path}`);
      if (!handler) {
        throw new Error(`No se registró la ruta ${method} ${path}`);
      }
      return handler;
    },
  };
}

function createUseCasesDouble() {
  return {
    create: jest.fn(),
    getById: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    list: jest.fn(),
    listOrders: jest.fn(),
  };
}

describe('DynamoOrderRepository (fase 2)', () => {
  const send = jest.fn();
  const client = { send } as unknown as DynamoDocumentClientLike;
  let repository: DynamoOrderRepository;

  beforeEach(() => {
    send.mockReset();
    repository = new DynamoOrderRepository(client, TABLE_NAME);
  });

  it('Create persiste con condición de no existencia', async () => {
    send.mockResolvedValue({});
    const order = buildOrder();

    await repository.create(order);

    expect(send).toHaveBeenCalledTimes(1);
    const input = commandInput(send.mock.calls[0][0]);
    expect(String(input.ConditionExpression)).toContain('attribute_not_exists');
    const item = input.Item as Record<string, any>;
    expect(item.orderId).toBe(order.orderId);
    expect(Number(item.total)).toBeCloseTo(order.total, 2);
    expect(Array.isArray(item.items)).toBe(true);
    expect(item.items).toHaveLength(order.items.length);
  });

  it('El mapeo de item preserva la orden', () => {
    const order = buildOrder({ total: 21.5 });

    const restored = repository.fromItem(repository.toItem(order));

    expect(restored.orderId).toBe(order.orderId);
    expect(restored.status).toBe(order.status);
    expect(restored.items).toEqual(order.items);
    expect(restored.createdAt).toBe(order.createdAt);
    expect(restored.total).toBeCloseTo(order.total, 2);
  });

  it('Error de duplicado al crear', async () => {
    send.mockRejectedValue(conditionalCheckFailed());

    await expect(repository.create(buildOrder())).rejects.toBeInstanceOf(OrderAlreadyExistsError);
  });

  it('Error de orden inexistente al actualizar', async () => {
    send.mockRejectedValue(conditionalCheckFailed());

    await expect(repository.update(buildOrder())).rejects.toBeInstanceOf(OrderNotFoundError);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('Error si el colaborador de datos no está disponible', async () => {
    const timeout = Object.assign(new Error('socket timeout'), {
      name: 'TimeoutError',
      $metadata: { httpStatusCode: 500 },
    });
    send.mockRejectedValue(timeout);

    await expect(repository.findById('order-1')).rejects.toBeInstanceOf(OrderRepositoryUnavailable);
  });
});

describe('OrderService (fase 2)', () => {
  it('Create calcula total y asigna identidad y estado', async () => {
    const { repository, create } = createOrderRepositoryDouble();
    const service = new OrderService(repository);

    const order = await service.create({
      items: [{ productId: 'product-1', quantity: 2, unitPrice: 10.5 }],
    });

    expect(typeof order.orderId).toBe('string');
    expect(order.orderId.length).toBeGreaterThan(0);
    expect(order.total).toBeCloseTo(21, 2);
    expect(order.status).toBe(OrderStatus.PENDING);
    expect(create).toHaveBeenCalledTimes(1);
    expect(create.mock.calls[0][0].total).toBeCloseTo(21, 2);
    expect(create.mock.calls[0][0].status).toBe(OrderStatus.PENDING);
  });

  it('Error con items inválidos', async () => {
    const { repository, create } = createOrderRepositoryDouble();
    const service = new OrderService(repository);

    await expect(service.create({ items: [] })).rejects.toBeInstanceOf(ValidationError);
    await expect(
      service.create({ items: [{ productId: 'product-1', quantity: 0, unitPrice: 10 }] }),
    ).rejects.toBeInstanceOf(ValidationError);
    expect(create).not.toHaveBeenCalled();
  });

  it('Error al consultar una orden inexistente', async () => {
    const { repository, findById } = createOrderRepositoryDouble();
    findById.mockResolvedValue(null);
    const service = new OrderService(repository);

    await expect(service.getById('missing-order')).rejects.toBeInstanceOf(OrderNotFoundError);
  });

  it('Error al modificar una orden en estado no modificable', async () => {
    const existing = buildOrder({ orderId: 'order-9', status: OrderStatus.PROCESSED });
    const { repository, findById, update } = createOrderRepositoryDouble();
    findById.mockResolvedValue(existing);
    const service = new OrderService(repository);

    await expect(
      service.update(existing.orderId, {
        items: [{ productId: 'product-2', quantity: 1, unitPrice: 5 }],
      }),
    ).rejects.toBeInstanceOf(InvalidOrderError);
    expect(update).not.toHaveBeenCalled();
  });

  it('Error si el repositorio falla', async () => {
    const failure = new OrderRepositoryUnavailable('create', new Error('timeout'));
    const { repository, create } = createOrderRepositoryDouble();
    create.mockRejectedValue(failure);
    const service = new OrderService(repository);

    await expect(
      service.create({ items: [{ productId: 'product-1', quantity: 1, unitPrice: 10 }] }),
    ).rejects.toBe(failure);
  });
});

describe('OrdersController (fase 2)', () => {
  it('POST /orders responde 201 con la orden creada', async () => {
    const order = buildOrder();
    const useCases = createUseCasesDouble();
    useCases.create.mockResolvedValue(order);
    const controller = new OrdersController(useCases as unknown as OrderUseCases);
    const harness = createRouterHarness();
    controller.register(harness.router);

    const response = createFakeResponse();
    await harness.handlerFor('POST', '/orders')(
      createFakeRequest({
        body: { items: [{ productId: 'product-1', quantity: 2, unitPrice: 10.5 }] },
      }),
      response,
    );

    expect(response.statusCode).toBe(201);
    expect(response.body).toEqual(order);
    expect(response.headers.location).toBe(`/orders/${order.orderId}`);
  });

  it('DELETE /orders/:id responde 204', async () => {
    const useCases = createUseCasesDouble();
    useCases.remove.mockResolvedValue(undefined);
    const controller = new OrdersController(useCases as unknown as OrderUseCases);
    const harness = createRouterHarness();
    controller.register(harness.router);

    const response = createFakeResponse();
    await harness.handlerFor('DELETE', '/orders/:id')(
      createFakeRequest({ params: { id: 'order-1' } }),
      response,
    );

    expect(response.statusCode).toBe(204);
    expect(response.body).toBeUndefined();
    expect(useCases.remove).toHaveBeenCalledWith('order-1');
  });

  it('Error 400 con cuerpo inválido', async () => {
    const useCases = createUseCasesDouble();
    const controller = new OrdersController(useCases as unknown as OrderUseCases);
    const harness = createRouterHarness();
    controller.register(harness.router);

    const invalidBodyResponse = createFakeResponse();
    await harness.handlerFor('POST', '/orders')(
      createFakeRequest({ body: {} }),
      invalidBodyResponse,
    );
    expect(invalidBodyResponse.statusCode).toBe(400);
    expect(useCases.create).not.toHaveBeenCalled();

    const invalidIdResponse = createFakeResponse();
    await harness.handlerFor('GET', '/orders/:id')(
      createFakeRequest({ params: { id: 'id invalido!' } }),
      invalidIdResponse,
    );
    expect(invalidIdResponse.statusCode).toBe(400);
    expect(useCases.getById).not.toHaveBeenCalled();
  });

  it('Error 404 sin exponer detalles internos', async () => {
    const useCases = createUseCasesDouble();
    useCases.getById.mockRejectedValue(new OrderNotFoundError('order-1'));
    const controller = new OrdersController(useCases as unknown as OrderUseCases);
    const harness = createRouterHarness();
    controller.register(harness.router);

    const response = createFakeResponse();
    await harness.handlerFor('GET', '/orders/:id')(
      createFakeRequest({ params: { id: 'order-1' } }),
      response,
    );

    expect(response.statusCode).toBe(404);
    const serialized = JSON.stringify(response.body);
    expect(serialized).not.toMatch(/stack|aws|dynamodb|credential/i);
  });

  it('Error 503 cuando falla el repositorio', async () => {
    const failure = Object.assign(new Error('fallo de conexion con credenciales internas'), {
      name: 'OrderRepositoryUnavailable',
      retryable: true,
      operation: 'delete',
    });
    const useCases = createUseCasesDouble();
    useCases.remove.mockRejectedValue(failure);
    const controller = new OrdersController(useCases as unknown as OrderUseCases);
    const harness = createRouterHarness();
    controller.register(harness.router);

    const response = createFakeResponse();
    await harness.handlerFor('DELETE', '/orders/:id')(
      createFakeRequest({ params: { id: 'order-1' } }),
      response,
    );

    expect(response.statusCode).toBe(503);
    const serialized = JSON.stringify(response.body);
    expect(serialized).not.toContain('credenciales');
    expect(serialized).not.toMatch(/stack|aws|dynamodb/i);
  });
});

// === ARCHIVO: app/src/acceptance/f3.test.ts ===
import { ListOrders } from '../application/orders/ListOrders';
import { InvalidCursorError, ValidationError } from '../domain/errors/DomainErrors';
import { OrderStatus } from '../domain/models/Order';
import type { Order } from '../domain/models/Order';
import type { OrderRepository } from '../domain/ports/OrderRepository';

function buildOrder(overrides: Partial<Order> = {}): Order {
  return {
    orderId: 'order-1',
    status: OrderStatus.PENDING,
    items: [{ productId: 'product-1', quantity: 2, unitPrice: 10.5 }],
    total: 21,
    createdAt: '2024-01-01T00:00:00.000Z',
    ...overrides,
  };
}

function createRepositoryDouble() {
  const listPage = jest.fn();
  const repository = {
    create: jest.fn().mockResolvedValue(undefined),
    findById: jest.fn().mockResolvedValue(null),
    list: jest.fn().mockResolvedValue({ items: [] }),
    update: jest.fn().mockResolvedValue(undefined),
    delete: jest.fn().mockResolvedValue(undefined),
    listPage,
  };

  return {
    repository: repository as unknown as OrderRepository,
    listPage,
  };
}

describe('ListOrders (fase 3)', () => {
  it('Primera página acotada devuelve cursor', async () => {
    const orders = Array.from({ length: 20 }, (_, index) =>
      buildOrder({ orderId: `order-${index + 1}` }),
    );
    const { repository, listPage } = createRepositoryDouble();
    listPage.mockResolvedValue({
      orders,
      lastEvaluatedKey: { orderId: 'order-20' },
    });
    const useCase = new ListOrders(repository);

    const page = await useCase.execute({ limit: 20 });

    expect(page.items).toHaveLength(20);
    expect(page.nextCursor).toEqual(expect.any(String));
    expect(listPage).toHaveBeenCalledTimes(1);
    expect(listPage).toHaveBeenCalledWith(20, undefined);
  });

  it('Un cursor válido recupera la página siguiente', async () => {
    const { repository, listPage } = createRepositoryDouble();
    listPage
      .mockResolvedValueOnce({
        orders: [buildOrder({ orderId: 'order-1' })],
        lastEvaluatedKey: { orderId: 'order-1' },
      })
      .mockResolvedValueOnce({
        orders: [buildOrder({ orderId: 'order-2' })],
      });
    const useCase = new ListOrders(repository);

    const firstPage = await useCase.execute({ limit: 1 });
    expect(firstPage.nextCursor).toBeDefined();

    const secondPage = await useCase.execute({ limit: 1, cursor: firstPage.nextCursor });

    expect(listPage).toHaveBeenNthCalledWith(2, 1, { orderId: 'order-1' });
    expect(secondPage.items.map((order) => order.orderId)).toEqual(['order-2']);
    expect(secondPage.nextCursor).toBeUndefined();
  });

  it('Error con límite fuera de rango', async () => {
    const { repository, listPage } = createRepositoryDouble();
    const useCase = new ListOrders(repository);

    await expect(useCase.execute({ limit: 0 })).rejects.toBeInstanceOf(ValidationError);
    await expect(useCase.execute({ limit: 51 })).rejects.toBeInstanceOf(ValidationError);
    expect(listPage).not.toHaveBeenCalled();
  });

  it('Error con cursor corrupto', async () => {
    const { repository, listPage } = createRepositoryDouble();
    const useCase = new ListOrders(repository);

    await expect(
      useCase.execute({ limit: 20, cursor: 'cursor-invalido' }),
    ).rejects.toBeInstanceOf(InvalidCursorError);
    expect(listPage).not.toHaveBeenCalled();
  });

  it('Error si el repositorio falla durante el listado', async () => {
    const failure = Object.assign(new Error('timeout del proveedor'), {
      name: 'OrderRepositoryUnavailable',
      retryable: true,
    });
    const { repository, listPage } = createRepositoryDouble();
    listPage.mockRejectedValue(failure);
    const useCase = new ListOrders(repository);

    await expect(useCase.execute({ limit: 20 })).rejects.toBe(failure);
  });
});

// === ARCHIVO: app/src/domain/ports/OrderUseCases.ts ===
import type { Order } from '../models/Order';
import type {
  CreateOrderRequest,
  ListOrdersQuery,
  UpdateOrderRequest,
} from '../models/OrderRequests';
import type { OrdersPage } from '../models/OrdersPage';

/**
 * Puerto de entrada que expone los casos de uso de ordenes a los adaptadores
 * externos. La capa HTTP depende de este contrato y nunca del repositorio.
 */
export interface OrderUseCases {
  create(input: CreateOrderRequest): Promise<Order>;

  getById(orderId: string): Promise<Order>;

  list(query?: ListOrdersQuery): Promise<OrdersPage>;

  update(orderId: string, input: UpdateOrderRequest): Promise<Order>;

  remove(orderId: string): Promise<void>;
}

export type OrderUseCasesPort = OrderUseCases;

// === ARCHIVO: app/src/infrastructure/dynamodb/TableProvisioningError.ts ===
export type TableProvisioningOperation = 'describe' | 'create' | 'wait' | 'validate' | 'unknown';

export interface TableProvisioningErrorOptions {
  readonly tableName?: string;
  readonly operation?: TableProvisioningOperation;
  readonly retryable?: boolean;
  readonly statusCode?: number;
  readonly code?: string;
  readonly cause?: unknown;
}

export interface TableProvisioningErrorContext {
  readonly tableName?: string;
  readonly operation?: TableProvisioningOperation;
}

const RETRYABLE_ERROR_NAMES = new Set([
  'ThrottlingException',
  'Throttling',
  'ProvisionedThroughputExceededException',
  'RequestLimitExceeded',
  'InternalServerError',
  'Internal Server Error',
  'ServiceUnavailable',
  'ServiceUnavailableException',
  'TimeoutError',
  'RequestTimeout',
  'RequestTimeoutException',
  'NetworkingError',
  'ECONNRESET',
  'ECONNREFUSED',
  'ETIMEDOUT',
  'EPIPE',
  'EAI_AGAIN',
]);

const NON_RETRYABLE_ERROR_NAMES = new Set([
  'ValidationException',
  'AccessDeniedException',
  'UnrecognizedClientException',
  'InvalidSignatureException',
  'ResourceNotFoundException',
  'ResourceInUseException',
]);

/**
 * Error de infraestructura que representa un fallo al comprobar o validar la
 * tabla de ordenes. Conserva el contexto del aprovisionamiento y la causa
 * original del SDK sin exponer credenciales ni detalles sensibles.
 */
export class TableProvisioningError extends Error {
  public readonly tableName?: string;
  public readonly operation: TableProvisioningOperation;
  public readonly retryable: boolean;
  public readonly statusCode?: number;
  public readonly code: string;
  public readonly rootCause?: unknown;

  constructor(message: string, options: TableProvisioningErrorOptions = {}) {
    super(message, options.cause !== undefined ? { cause: options.cause } : undefined);
    Object.setPrototypeOf(this, new.target.prototype);

    this.name = 'TableProvisioningError';
    this.tableName = normalizeTableName(options.tableName);
    this.operation = options.operation ?? 'unknown';
    this.retryable = options.retryable ?? false;
    this.statusCode = normalizeStatusCode(options.statusCode);
    this.code = normalizeCode(options.code) ?? 'TABLE_PROVISIONING_ERROR';
    this.rootCause = options.cause;
  }

  /** Fallo al comprobar el estado de la tabla. */
  static describe(tableName: string, cause?: unknown): TableProvisioningError {
    return new TableProvisioningError(
      `No fue posible comprobar la tabla ${tableName}.`,
      { tableName, operation: 'describe', retryable: isRetryableProvisioningFailure(cause), cause },
    );
  }

  /** Fallo al esperar que la tabla quede activa. */
  static waitUntilActive(tableName: string, cause?: unknown): TableProvisioningError {
    return new TableProvisioningError(
      `La tabla ${tableName} no quedó activa dentro del tiempo esperado.`,
      { tableName, operation: 'wait', retryable: true, cause },
    );
  }

  /** La definición declarada no cumple las claves mínimas esperadas. */
  static invalidDefinition(tableName: string, detail: string): TableProvisioningError {
    return new TableProvisioningError(
      `La definición de la tabla ${tableName} no es válida: ${detail}`,
      { tableName, operation: 'validate', retryable: false, code: 'INVALID_TABLE_DEFINITION' },
    );
  }

  /**
   * Normaliza cualquier error del SDK a un TableProvisioningError. Si el
   * error ya es de este tipo, se devuelve tal cual para no perder contexto.
   */
  static from(error: unknown, context: TableProvisioningErrorContext = {}): TableProvisioningError {
    if (error instanceof TableProvisioningError) {
      return error;
    }

    const operation = context.operation ?? 'unknown';
    const tableName = normalizeTableName(context.tableName);
    const target = tableName ? `la tabla ${tableName}` : 'la tabla de ordenes';
    const detail = readErrorMessage(error);

    return new TableProvisioningError(
      `No fue posible completar la operación ${operation} sobre ${target}.`
        + (detail ? ` Detalle: ${detail}` : ''),
      {
        tableName,
        operation,
        retryable: isRetryableProvisioningFailure(error),
        statusCode: readHttpStatusCode(error),
        code: readErrorName(error),
        cause: error,
      },
    );
  }
}

/** Type guard para consumidores que solo reciben un error desconocido. */
export function isTableProvisioningError(error: unknown): error is TableProvisioningError {
  return error instanceof TableProvisioningError;
}

/**
 * Indica si el fallo es transitorio (conectividad, throttling o error del
 * servicio) y por tanto tiene sentido reintentarlo.
 */
export function isRetryableProvisioningFailure(error: unknown): boolean {
  if (error instanceof TableProvisioningError) {
    return error.retryable;
  }

  const name = readErrorName(error);
  if (!name) {
    return false;
  }
  if (NON_RETRYABLE_ERROR_NAMES.has(name)) {
    return false;
  }
  if (RETRYABLE_ERROR_NAMES.has(name)) {
    return true;
  }

  const statusCode = readHttpStatusCode(error);
  return statusCode !== undefined && (statusCode === 429 || statusCode >= 500);
}

function normalizeTableName(tableName?: string): string | undefined {
  if (typeof tableName !== 'string') {
    return undefined;
  }
  const trimmed = tableName.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function normalizeStatusCode(statusCode?: number): number | undefined {
  return typeof statusCode === 'number' && Number.isInteger(statusCode) ? statusCode : undefined;
}

function normalizeCode(code?: string): string | undefined {
  if (typeof code !== 'string') {
    return undefined;
  }
  const trimmed = code.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function firstNonBlankString(values: readonly unknown[]): string | undefined {
  for (const value of values) {
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }
  return undefined;
}

function readErrorName(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null) {
    return undefined;
  }
  const candidate = error as { name?: unknown; code?: unknown; Code?: unknown; __type?: unknown };
  return firstNonBlankString([candidate.name, candidate.code, candidate.Code, candidate.__type]);
}

function readHttpStatusCode(error: unknown): number | undefined {
  if (typeof error !== 'object' || error === null) {
    return undefined;
  }
  const candidate = error as { $metadata?: unknown; statusCode?: unknown };
  if (typeof candidate.statusCode === 'number' && Number.isInteger(candidate.statusCode)) {
    return candidate.statusCode;
  }
  const metadata = candidate.$metadata;
  if (typeof metadata === 'object' && metadata !== null) {
    const httpStatusCode = (metadata as { httpStatusCode?: unknown }).httpStatusCode;
    if (typeof httpStatusCode === 'number' && Number.isInteger(httpStatusCode)) {
      return httpStatusCode;
    }
  }
  return undefined;
}

function readErrorMessage(error: unknown): string | undefined {
  if (error instanceof Error) {
    return firstNonBlankString([error.message]);
  }
  if (typeof error === 'string') {
    return firstNonBlankString([error]);
  }
  return undefined;
}

// === ARCHIVO: app/src/infrastructure/dynamodb/OrdersTableDefinition.ts ===
import type { OrdersTableDefinition } from './ensureOrdersTable';

export type DynamoScalarKeyType = 'S' | 'N' | 'B';
export type ProjectionType = 'ALL' | 'KEYS_ONLY' | 'INCLUDE';

export interface OrdersTableIndexDefinition {
  readonly indexName: string;
  readonly partitionKeyName: string;
  readonly partitionKeyType: DynamoScalarKeyType;
  readonly sortKeyName?: string;
  readonly sortKeyType?: DynamoScalarKeyType;
  readonly projectionType: ProjectionType;
}

/**
 * Descripción completa de la tabla de ordenes. Extiende el contrato que
 * consume el bootstrap de infraestructura con los índices necesarios para
 * las consultas por estado y fecha de creación.
 */
export interface OrdersTableDescription extends OrdersTableDefinition {
  readonly tableName: string;
  readonly partitionKeyName: string;
  readonly partitionKeyType: DynamoScalarKeyType;
  readonly keySchema: ReadonlyArray<Record<string, unknown>>;
  readonly attributeDefinitions: ReadonlyArray<Record<string, unknown>>;
  readonly billingMode: string;
  readonly indexes: readonly OrdersTableIndexDefinition[];
}

export const ORDERS_TABLE_NAME = 'orders';
export const ORDERS_PARTITION_KEY = 'orderId';
export const ORDERS_STATUS_INDEX = 'status-createdAt-index';

/**
 * Definición por defecto: clave de partición orderId, facturación bajo
 * demanda e índice para listar ordenes por estado ordenadas por fecha.
 */
export const ORDERS_TABLE_DESCRIPTION: OrdersTableDescription = {
  tableName: ORDERS_TABLE_NAME,
  partitionKeyName: ORDERS_PARTITION_KEY,
  partitionKeyType: 'S',
  keySchema: [
    { AttributeName: ORDERS_PARTITION_KEY, KeyType: 'HASH' },
  ],
  attributeDefinitions: [
    { AttributeName: ORDERS_PARTITION_KEY, AttributeType: 'S' },
    { AttributeName: 'status', AttributeType: 'S' },
    { AttributeName: 'createdAt', AttributeType: 'S' },
  ],
  billingMode: 'PAY_PER_REQUEST',
  indexes: [
    {
      indexName: ORDERS_STATUS_INDEX,
      partitionKeyName: 'status',
      partitionKeyType: 'S',
      sortKeyName: 'createdAt',
      sortKeyType: 'S',
      projectionType: 'ALL',
    },
  ],
};

/**
 * Devuelve la definición lista para el bootstrap, respetando el nombre de
 * tabla configurado por entorno. Nunca incluye nombres de otros ambientes.
 */
export function buildOrdersTableDefinition(tableName?: string): OrdersTableDescription {
  const resolvedName = normalizeTableName(tableName) ?? ORDERS_TABLE_NAME;

  return {
    ...ORDERS_TABLE_DESCRIPTION,
    tableName: resolvedName,
    TableName: resolvedName,
    name: resolvedName,
    partitionKeyName: ORDERS_PARTITION_KEY,
    partitionKeyType: 'S',
    keySchema: [
      { AttributeName: ORDERS_PARTITION_KEY, KeyType: 'HASH' },
    ],
    attributeDefinitions: ORDERS_TABLE_DESCRIPTION.attributeDefinitions.map((attribute) => ({
      ...attribute,
    })),
    indexes: ORDERS_TABLE_DESCRIPTION.indexes.map((index) => ({ ...index })),
  };
}

/** Alias semántico para consumidores que construyen la definición. */
export const createOrdersTableDefinition = buildOrdersTableDefinition;

/** Devuelve una copia aislada de la descripción por defecto. */
export function describeOrdersTable(tableName?: string): OrdersTableDescription {
  return buildOrdersTableDefinition(tableName);
}

/** Busca la definición de un índice declarado en la tabla de ordenes. */
export function findOrdersTableIndex(
  indexName: string,
  tableName?: string,
): OrdersTableIndexDefinition | undefined {
  const description = buildOrdersTableDefinition(tableName);
  return description.indexes.find((index) => index.indexName === indexName);
}

function normalizeTableName(tableName?: string): string | undefined {
  if (typeof tableName !== 'string') {
    return undefined;
  }
  const trimmed = tableName.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

// === ARCHIVO: app/src/infrastructure/dynamodb/DynamoDbClients.ts ===
import {
  DynamoDBClient,
  type DynamoDBClientConfig,
} from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  type TranslateConfig,
} from '@aws-sdk/lib-dynamodb';
import type { AppConfig } from '../../config/environment';

export interface DynamoDbClientOverrides {
  readonly region?: string;
  readonly endpoint?: string;
  readonly maxAttempts?: number;
  readonly credentials?: DynamoDBClientConfig['credentials'];
  readonly translateConfig?: TranslateConfig;
}

export interface ResolvedDynamoDbSettings {
  readonly region: string;
  readonly tableName: string;
  readonly endpoint?: string;
  readonly isLocal: boolean;
  readonly maxAttempts: number;
}

export interface DynamoDbClients {
  readonly client: DynamoDBClient;
  readonly documentClient: DynamoDBDocumentClient;
  readonly tableName: string;
  readonly region: string;
  readonly endpoint?: string;
  readonly isLocal: boolean;
}

export const DEFAULT_DYNAMODB_REGION = 'us-east-1';
export const DEFAULT_ORDERS_TABLE_NAME = 'orders';
export const DEFAULT_MAX_ATTEMPTS = 3;

const DEFAULT_TRANSLATE_CONFIG: TranslateConfig = {
  marshallOptions: {
    removeUndefinedValues: true,
    convertClassInstanceToMap: false,
    convertEmptyValues: false,
  },
  unmarshallOptions: {
    wrapNumbers: false,
  },
};

/**
 * Resuelve la configuración efectiva de DynamoDB a partir de AppConfig.
 * Da prioridad a los overrides explícitos, luego al subobjeto dynamodb y
 * finalmente a los campos planos del entorno.
 */
export function resolveDynamoDbSettings(
  config: AppConfig,
  overrides: DynamoDbClientOverrides = {},
): ResolvedDynamoDbSettings {
  const region = firstNonBlank(
    overrides.region,
    config.dynamodb?.region,
    config.awsRegion,
  ) ?? DEFAULT_DYNAMODB_REGION;

  const tableName = firstNonBlank(
    config.ordersTableName,
    config.dynamodb?.tableName,
  ) ?? DEFAULT_ORDERS_TABLE_NAME;

  const endpoint = firstNonBlank(
    overrides.endpoint,
    config.dynamodb?.endpoint,
    config.dynamodbEndpoint,
  );

  const maxAttempts = normalizeMaxAttempts(overrides.maxAttempts);

  return {
    region,
    tableName,
    endpoint,
    isLocal: config.isLocal || endpoint !== undefined,
    maxAttempts,
  };
}

/**
 * Construye la configuración del SDK sin fijar credenciales en el código.
 * Si existen variables AWS_* se usan; en caso contrario se delega en la
 * cadena por defecto del SDK (roles de IAM, perfiles o entorno).
 */
export function buildDynamoDbClientConfig(
  config: AppConfig,
  overrides: DynamoDbClientOverrides = {},
): DynamoDBClientConfig {
  return toClientConfig(resolveDynamoDbSettings(config, overrides), overrides);
}

/** Crea el cliente base de DynamoDB para operaciones de control de tabla. */
export function createDynamoDbClient(
  config: AppConfig,
  overrides: DynamoDbClientOverrides = {},
): DynamoDBClient {
  const settings = resolveDynamoDbSettings(config, overrides);
  return new DynamoDBClient(toClientConfig(settings, overrides));
}

/** Crea el cliente documental conservando el marshalling por defecto. */
export function createDynamoDbDocumentClient(
  client: DynamoDBClient,
  translateConfig: TranslateConfig = DEFAULT_TRANSLATE_CONFIG,
): DynamoDBDocumentClient {
  return DynamoDBDocumentClient.from(client, translateConfig);
}

/**
 * Fábrica principal usada por la composición de la aplicación. Entrega el
 * cliente base y el documental ya configurados, junto con el nombre de la
 * tabla resuelto para los adaptadores de persistencia.
 */
export function createDynamoDbClients(
  config: AppConfig,
  overrides: DynamoDbClientOverrides = {},
): DynamoDbClients {
  const settings = resolveDynamoDbSettings(config, overrides);
  const client = new DynamoDBClient(toClientConfig(settings, overrides));
  const documentClient = createDynamoDbDocumentClient(
    client,
    overrides.translateConfig ?? DEFAULT_TRANSLATE_CONFIG,
  );

  return {
    client,
    documentClient,
    tableName: settings.tableName,
    region: settings.region,
    endpoint: settings.endpoint,
    isLocal: settings.isLocal,
  };
}

/**
 * Libera los recursos de los clientes cuando la aplicación se apaga. Es
 * seguro llamarlo varias veces; el SDK ignora clientes ya destruidos.
 */
export function destroyDynamoDbClients(clients: DynamoDbClients): void {
  clients.documentClient.destroy();
  clients.client.destroy();
}

/** Comprueba si la configuración apunta a un emulador o endpoint local. */
export function isLocalDynamoDb(config: AppConfig): boolean {
  return config.isLocal
    || firstNonBlank(config.dynamodb?.endpoint, config.dynamodbEndpoint) !== undefined;
}

function toClientConfig(
  settings: ResolvedDynamoDbSettings,
  overrides: DynamoDbClientOverrides,
): DynamoDBClientConfig {
  const clientConfig: DynamoDBClientConfig = {
    region: settings.region,
    maxAttempts: settings.maxAttempts,
  };

  if (settings.endpoint) {
    clientConfig.endpoint = settings.endpoint;
  }

  const credentials = overrides.credentials ?? resolveEnvironmentCredentials();
  if (credentials) {
    clientConfig.credentials = credentials;
  }

  return clientConfig;
}

function resolveEnvironmentCredentials(): DynamoDBClientConfig['credentials'] | undefined {
  const accessKeyId = readEnv('AWS_ACCESS_KEY_ID');
  const secretAccessKey = readEnv('AWS_SECRET_ACCESS_KEY');

  if (!accessKeyId || !secretAccessKey) {
    return undefined;
  }

  const sessionToken = readEnv('AWS_SESSION_TOKEN');
  return sessionToken
    ? { accessKeyId, secretAccessKey, sessionToken }
    : { accessKeyId, secretAccessKey };
}

function readEnv(name: string): string | undefined {
  const value = process.env[name];
  if (typeof value !== 'string') {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function firstNonBlank(...values: Array<string | undefined>): string | undefined {
  for (const value of values) {
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }
  return undefined;
}

function normalizeMaxAttempts(maxAttempts?: number): number {
  if (typeof maxAttempts !== 'number' || !Number.isInteger(maxAttempts) || maxAttempts < 1) {
    return DEFAULT_MAX_ATTEMPTS;
  }
  return Math.min(maxAttempts, 10);
}

// === ARCHIVO: app/src/infrastructure/http/errorHandler.ts ===
import type { NextFunction, Request, Response } from 'express';
import {
  DomainError,
  InvalidOrderError,
  OrderNotFoundError,
} from '../../domain/errors/DomainErrors';
import { TableProvisioningError } from '../dynamodb/TableProvisioningError';

export interface HttpErrorResponse {
  code: string;
  message: string;
  details?: string[];
}

export interface NormalizedHttpError {
  status: number;
  body: HttpErrorResponse;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function firstNumber(candidates: unknown[]): number | undefined {
  for (const candidate of candidates) {
    if (typeof candidate === 'number' && Number.isInteger(candidate)) {
      return candidate;
    }
  }

  return undefined;
}

function normalizeStatus(value: unknown): number {
  const status = isRecord(value)
    ? firstNumber([value.statusCode, value.status])
    : undefined;

  if (status !== undefined && status >= 400 && status <= 599) {
    return status;
  }

  return 500;
}

function normalizeDetails(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) {
    return undefined;
  }

  const details = value.filter(
    (detail): detail is string =>
      typeof detail === 'string' && detail.trim().length > 0,
  );

  return details.length > 0 ? details : undefined;
}

function isMalformedJson(error: unknown): boolean {
  return (
    error instanceof SyntaxError &&
    isRecord(error) &&
    error.status === 400 &&
    'body' in error
  );
}

function readClientStatus(error: unknown): number | undefined {
  if (!isRecord(error)) {
    return undefined;
  }

  const status = firstNumber([error.statusCode, error.status]);
  return status !== undefined && status >= 400 && status < 500
    ? status
    : undefined;
}

function codeForStatus(status: number): string {
  switch (status) {
    case 400:
      return 'BAD_REQUEST';
    case 401:
      return 'UNAUTHORIZED';
    case 403:
      return 'FORBIDDEN';
    case 404:
      return 'NOT_FOUND';
    case 409:
      return 'CONFLICT';
    case 413:
      return 'PAYLOAD_TOO_LARGE';
    case 415:
      return 'UNSUPPORTED_MEDIA_TYPE';
    case 429:
      return 'TOO_MANY_REQUESTS';
    case 503:
      return 'SERVICE_UNAVAILABLE';
    default:
      return status >= 500 ? 'INTERNAL_ERROR' : 'REQUEST_ERROR';
  }
}

function serverErrorMessage(status: number): string {
  return status === 503
    ? 'El servicio no está disponible temporalmente. Intente nuevamente.'
    : 'Ocurrió un error interno al procesar la solicitud.';
}

function fromDomainError(error: DomainError): NormalizedHttpError {
  const status = normalizeStatus(error);

  if (status >= 500) {
    return {
      status,
      body: {
        code: codeForStatus(status),
        message: serverErrorMessage(status),
      },
    };
  }

  const details = normalizeDetails(error.details);
  return {
    status,
    body: {
      code: error.code || codeForStatus(status),
      message: error.message,
      ...(details ? { details } : {}),
    },
  };
}

/**
 * Convierte cualquier error en el contrato HTTP uniforme sin exponer causas,
 * mensajes ni trazas internas cuando la falla pertenece al servidor.
 */
export function normalizeHttpError(error: unknown): NormalizedHttpError {
  if (error instanceof TableProvisioningError) {
    return {
      status: 503,
      body: {
        code: 'SERVICE_UNAVAILABLE',
        message: serverErrorMessage(503),
      },
    };
  }

  if (
    error instanceof OrderNotFoundError ||
    error instanceof InvalidOrderError ||
    error instanceof DomainError
  ) {
    return fromDomainError(error);
  }

  if (isMalformedJson(error)) {
    return {
      status: 400,
      body: {
        code: 'INVALID_JSON',
        message: 'El cuerpo de la solicitud no contiene JSON válido.',
      },
    };
  }

  const clientStatus = readClientStatus(error);
  if (clientStatus !== undefined) {
    return {
      status: clientStatus,
      body: {
        code: codeForStatus(clientStatus),
        message:
          clientStatus === 404
            ? 'El recurso solicitado no existe.'
            : 'La solicitud no pudo ser procesada.',
      },
    };
  }

  return {
    status: 500,
    body: {
      code: 'INTERNAL_ERROR',
      message: serverErrorMessage(500),
    },
  };
}

function sendJson(
  response: Response,
  status: number,
  body: HttpErrorResponse,
): void {
  response.statusCode = status;
  response.json(body);
}

export function notFoundHandler(
  _request: Request,
  response: Response,
): void {
  sendJson(response, 404, {
    code: 'NOT_FOUND',
    message: 'La ruta solicitada no existe.',
  });
}

export function errorHandler(
  error: unknown,
  _request: Request,
  response: Response,
  next: NextFunction,
): void {
  if (response.headersSent) {
    next(error);
    return;
  }

  const normalized = normalizeHttpError(error);

  if (normalized.status >= 500) {
    console.error('[orders-api] request failed', error);
  }

  sendJson(response, normalized.status, normalized.body);
}

export default errorHandler;

// === ARCHIVO: app/src/app.ts ===
import compression from 'compression';
import express, {
  type ErrorRequestHandler,
  type Express,
  type RequestHandler,
  type Response,
  Router,
} from 'express';
import helmet from 'helmet';
import type { OrderUseCases } from './domain/ports/OrderUseCases';
import { errorHandler, notFoundHandler } from './infrastructure/http/errorHandler';
import { OrdersController } from './infrastructure/http/OrdersController';

export interface CreateAppOptions {
  readonly beforeOrders?: RequestHandler;
}

interface HealthPayload {
  status: 'ok';
  service: 'orders-api';
  timestamp: string;
}

export function createApp(
  useCases: OrderUseCases,
  options: CreateAppOptions = {},
): Express {
  const app = express();
  const controller = new OrdersController(useCases);
  const ordersRouter = Router();
  let routesRegistered = false;

  const registerOrderRoutes: RequestHandler = (_request, _response, next) => {
    if (routesRegistered) {
      next();
      return;
    }

    try {
      controller.register(ordersRouter);
      routesRegistered = true;
      next();
    } catch (error) {
      next(error);
    }
  };

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(compression());
  app.use(express.json({ limit: '1mb', strict: true }));

  app.get('/health', (_request, response: Response<HealthPayload>) => {
    response.status(200).json({
      status: 'ok',
      service: 'orders-api',
      timestamp: new Date().toISOString(),
    });
  });

  if (options.beforeOrders) {
    app.use('/orders', options.beforeOrders);
  }

  app.use('/orders', registerOrderRoutes);
  app.use(ordersRouter);

  app.use(notFoundHandler);
  app.use(errorHandler as ErrorRequestHandler);

  return app;
}

export default createApp;

// === ARCHIVO: app/src/server.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import 'dotenv/config';

import { createServer, type RequestListener, type Server } from 'node:http';
import express, {
  type Express,
  type NextFunction,
  type Request,
  type RequestHandler,
  type Response,
} from 'express';
import {
  DynamoDBClient,
  type DynamoDBClientConfig,
} from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';

import * as appModule from './app';
import type { CreateAppOptions } from './app';
import { ListOrders } from './application/orders/ListOrders';
import { OrderService } from './application/orders/OrderService';
import * as environmentModule from './config/environment';
import type { AppConfig } from './config/environment';
import { DomainError } from './domain/errors/DomainErrors';
import type { OrderUseCases } from './domain/ports/OrderUseCases';
import * as dynamoClientsModule from './infrastructure/dynamodb/DynamoDbClients';
import type { DynamoDbClients } from './infrastructure/dynamodb/DynamoDbClients';
import { DynamoOrderRepository } from './infrastructure/dynamodb/DynamoOrderRepository';
import {
  ensureOrdersTable,
  type OrdersTableDefinition,
} from './infrastructure/dynamodb/ensureOrdersTable';
import { OrdersController } from './infrastructure/http/OrdersController';

const DEFAULT_PORT = 3000;
const DEFAULT_REGION = 'us-east-1';
const DEFAULT_TABLE_NAME = 'orders';

export type EnsureOrdersTableInvoker = (
  client: DynamoDbClients['client'],
  definition: OrdersTableDefinition,
) => Promise<unknown>;

export interface OrdersRuntime {
  readonly config: AppConfig;
  readonly clients: DynamoDbClients;
  readonly repository: DynamoOrderRepository;
  readonly orderService: OrderService;
  readonly app: Express;
  readonly ensureInfrastructure: () => Promise<void>;
}

export interface RunningOrdersServer extends OrdersRuntime {
  readonly server: Server;
  close(): Promise<void>;
}

export interface StartServerOptions {
  readonly port?: number;
  readonly provisionBeforeListen?: boolean;
}

export interface CreateOrdersRuntimeOptions {
  readonly config?: AppConfig;
  readonly clients?: DynamoDbClients;
  readonly provisionOrdersTable?: EnsureOrdersTableInvoker;
  readonly beforeOrders?: RequestHandler;
}

interface RuntimeBundle {
  readonly runtime: OrdersRuntime;
  readonly ensureInfrastructure: () => Promise<void>;
}

type CreateAppFactory = (
  useCases: OrderUseCases,
  options?: CreateAppOptions,
) => Express;

type ConfigLoader = (source?: NodeJS.ProcessEnv) => AppConfig;
type DynamoClientsFactory = (config: AppConfig) => DynamoDbClients;

export function createOrdersRuntime(
  options: CreateOrdersRuntimeOptions = {},
): OrdersRuntime {
  return buildRuntime(options).runtime;
}

export async function startServer(
  options: StartServerOptions = {},
): Promise<RunningOrdersServer> {
  const baseConfig = loadApplicationConfig();
  const config: AppConfig =
    options.port === undefined
      ? baseConfig
      : { ...baseConfig, port: normalizePort(options.port, baseConfig.port) };

  const { runtime, ensureInfrastructure } = buildRuntime({ config });

  // La provision se ejecuta unicamente cuando se solicita de forma explicita.
  if (options.provisionBeforeListen === true) {
    await ensureInfrastructure();
  }

  const server = createServer(runtime.app as unknown as RequestListener);
  const port = normalizePort(runtime.config.port, DEFAULT_PORT);
  await listen(server, port);

  return {
    ...runtime,
    server,
    close: createCloseHandler(server, runtime.clients),
  };
}

function buildRuntime(options: CreateOrdersRuntimeOptions): RuntimeBundle {
  throw new Error('TODO(reto): buildRuntime');
}

function createUseCases(
  orderService: OrderService,
  listOrdersCase: ListOrders,
): OrderUseCases {
  throw new Error('TODO(reto): createUseCases');
}

function createEnsureInfrastructure(
  clients: DynamoDbClients,
  tableName: string,
  provision: EnsureOrdersTableInvoker,
): () => Promise<void> {
  let pending: Promise<void> | undefined;

  return () => {
    if (pending === undefined) {
      const definition = buildOrdersTableProvisioningDefinition(tableName);
      pending = (async () => {
        try {
          await provision(clients.client, definition);
        } catch (error) {
          pending = undefined;
          throw error;
        }
      })();
    }
    return pending;
  };
}

function buildOrdersTableProvisioningDefinition(
  tableName: string,
): OrdersTableDefinition {
  return {
    tableName,
    partitionKeyName: 'orderId',
    partitionKeyType: 'S',
    keySchema: [{ AttributeName: 'orderId', KeyType: 'HASH' }],
    attributeDefinitions: [
      { AttributeName: 'orderId', AttributeType: 'S' },
    ],
    billingMode: 'PAY_PER_REQUEST',
  };
}

function createHttpApplication(
  useCases: OrderUseCases,
  options: CreateAppOptions,
): Express {
  const moduleRecord = appModule as unknown as Record<string, unknown>;
  const candidate =
    moduleRecord.createApp ??
    moduleRecord.buildApp ??
    moduleRecord.createApplication ??
    moduleRecord.default;

  if (typeof candidate === 'function') {
    return (candidate as CreateAppFactory)(useCases, options);
  }

  return buildFallbackApplication(useCases, options);
}

function buildFallbackApplication(
  useCases: OrderUseCases,
  options: CreateAppOptions,
): Express {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  if (options.beforeOrders) {
    app.use(options.beforeOrders);
  }

  app.get('/health', (_request: Request, response: Response) => {
    response.status(200).json({
      status: 'ok',
      service: 'orders-api',
      timestamp: new Date().toISOString(),
    });
  });

  const controller = new OrdersController(useCases);
  const ordersRouter = express.Router();
  controller.register(ordersRouter);
  app.use('/orders', ordersRouter);
  app.use(ordersRouter);

  app.use((request: Request, response: Response) => {
    response.status(404).json({
      code: 'NOT_FOUND',
      message: `No existe la ruta ${request.method} ${request.originalUrl}.`,
    });
  });

  app.use(
    (
      error: unknown,
      _request: Request,
      response: Response,
      next: NextFunction,
    ) => {
      if (response.headersSent) {
        next(error);
        return;
      }
      if (error instanceof DomainError) {
        response.status(error.statusCode).json({
          code: error.code,
          message: error.message,
          details: error.details,
        });
        return;
      }
      if (error instanceof SyntaxError) {
        response.status(400).json({
          code: 'INVALID_JSON',
          message: 'El cuerpo de la solicitud no es un JSON valido.',
        });
        return;
      }
      response.status(500).json({
        code: 'INTERNAL_ERROR',
        message: 'Ocurrio un error interno al procesar la solicitud.',
      });
    },
  );

  return app;
}

function createDynamoClients(config: AppConfig): DynamoDbClients {
  const moduleRecord = dynamoClientsModule as unknown as Record<
    string,
    unknown
  >;
  const candidate =
    moduleRecord.createDynamoDbClients ??
    moduleRecord.createDynamoClients ??
    moduleRecord.createClients ??
    moduleRecord.buildDynamoDbClients ??
    moduleRecord.default;

  if (typeof candidate === 'function') {
    const clients = (candidate as DynamoClientsFactory)(config);
    if (isDynamoDbClients(clients)) {
      return clients;
    }
  }

  return createLocalDynamoClients(config);
}

function createLocalDynamoClients(config: AppConfig): DynamoDbClients {
  const clientConfig: DynamoDBClientConfig = {
    region: config.awsRegion,
    maxAttempts: 3,
  };

  if (config.dynamodbEndpoint) {
    clientConfig.endpoint = config.dynamodbEndpoint;
  }

  if (config.isLocal) {
    const accessKeyId = firstNonBlank(process.env.AWS_ACCESS_KEY_ID) ?? 'local';
    const secretAccessKey =
      firstNonBlank(process.env.AWS_SECRET_ACCESS_KEY) ?? 'local';
    const sessionToken = firstNonBlank(process.env.AWS_SESSION_TOKEN);
    clientConfig.credentials = sessionToken
      ? { accessKeyId, secretAccessKey, sessionToken }
      : { accessKeyId, secretAccessKey };
  }

  const client = new DynamoDBClient(clientConfig);
  const documentClient = DynamoDBDocumentClient.from(client, {
    marshallOptions: { removeUndefinedValues: true },
  });

  return {
    client,
    documentClient,
    tableName: config.ordersTableName,
    region: config.awsRegion,
    endpoint: config.dynamodbEndpoint,
    isLocal: config.isLocal,
  };
}

function isDynamoDbClients(value: unknown): value is DynamoDbClients {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Partial<DynamoDbClients>;
  return (
    typeof candidate.client === 'object' &&
    candidate.client !== null &&
    typeof candidate.documentClient === 'object' &&
    candidate.documentClient !== null
  );
}

function loadApplicationConfig(): AppConfig {
  const moduleRecord = environmentModule as unknown as Record<string, unknown>;
  const candidate =
    moduleRecord.loadConfig ??
    moduleRecord.loadEnvironment ??
    moduleRecord.loadAppConfig ??
    moduleRecord.getConfig ??
    moduleRecord.readConfig ??
    moduleRecord.createConfig;

  if (typeof candidate === 'function') {
    const config = (candidate as ConfigLoader)(process.env);
    if (isAppConfig(config)) {
      return config;
    }
  }

  const exportedConfig = moduleRecord.config ?? moduleRecord.appConfig;
  if (isAppConfig(exportedConfig)) {
    return exportedConfig;
  }

  return buildFallbackConfig(process.env);
}

function isAppConfig(value: unknown): value is AppConfig {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Partial<AppConfig>;
  return (
    typeof candidate.port === 'number' &&
    typeof candidate.awsRegion === 'string' &&
    typeof candidate.ordersTableName === 'string'
  );
}

function buildFallbackConfig(source: NodeJS.ProcessEnv): AppConfig {
  const nodeEnv = firstNonBlank(source.NODE_ENV) ?? 'development';
  const port = parseEnvironmentPort(source.PORT) ?? DEFAULT_PORT;
  const awsRegion =
    firstNonBlank(source.AWS_REGION, source.AWS_DEFAULT_REGION) ??
    DEFAULT_REGION;
  const ordersTableName =
    firstNonBlank(
      source.DYNAMODB_TABLE_NAME,
      source.ORDERS_TABLE_NAME,
      source.TABLE_NAME,
    ) ?? DEFAULT_TABLE_NAME;
  const endpointValue = firstNonBlank(
    source.DYNAMODB_ENDPOINT,
    source.DYNAMODB_LOCAL_ENDPOINT,
  );
  const dynamodbEndpoint = endpointValue
    ? endpointValue.replace(/\/+$/, '')
    : undefined;
  const isLocal =
    nodeEnv !== 'production' &&
    (dynamodbEndpoint !== undefined ||
      firstNonBlank(source.DYNAMODB_LOCAL) === 'true');

  return Object.freeze({
    nodeEnv,
    port,
    awsRegion,
    ordersTableName,
    dynamodbEndpoint,
    isLocal,
    dynamodb: Object.freeze({
      region: awsRegion,
      tableName: ordersTableName,
      endpoint: dynamodbEndpoint,
    }),
  });
}

function parseEnvironmentPort(value: string | undefined): number | undefined {
  const raw = firstNonBlank(value);
  if (!raw) {
    return undefined;
  }
  const port = Number(raw);
  return Number.isInteger(port) && port >= 1 && port <= 65535
    ? port
    : undefined;
}

function normalizePort(value: number | undefined, fallback: number): number {
  return typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= 65535
    ? value
    : fallback;
}

function firstNonBlank(
  ...values: Array<string | undefined>
): string | undefined {
  for (const value of values) {
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }
  return undefined;
}

function listen(server: Server, port: number): Promise<void> {
  return new Promise((resolve, reject) => {
    function cleanup(): void {
      server.off('error', onError);
      server.off('listening', onListening);
    }
    function onError(error: Error): void {
      cleanup();
      reject(error);
    }
    function onListening(): void {
      cleanup();
      resolve();
    }

    server.once('error', onError);
    server.once('listening', onListening);
    server.listen(port);
  });
}

function createCloseHandler(
  server: Server,
  clients: DynamoDbClients,
): () => Promise<void> {
  let closePromise: Promise<void> | undefined;

  return () => {
    if (closePromise === undefined) {
      closePromise = (async () => {
        try {
          if (server.listening) {
            await new Promise<void>((resolve, reject) => {
              server.close((error?: Error) => {
                if (error) {
                  reject(error);
                  return;
                }
                resolve();
              });
            });
          }
        } finally {
          try {
            clients.documentClient.destroy();
          } finally {
            clients.client.destroy();
          }
        }
      })();
    }
    return closePromise;
  };
}

export const createOrdersServer = createOrdersRuntime;
export const createRuntime = createOrdersRuntime;
export const startOrdersServer = startServer;
export const start = startServer;
export const bootstrap = startServer;

export default startServer;

// === ARCHIVO: app/src/main.ts ===
import { type RunningOrdersServer, startServer } from './server';

let runningServer: RunningOrdersServer | undefined;
let shutdownStarted = false;

async function shutdown(signal: NodeJS.Signals): Promise<void> {
  if (shutdownStarted) {
    return;
  }

  shutdownStarted = true;
  console.log(`[orders-api] received ${signal}, shutting down`);

  const current = runningServer;
  if (!current) {
    process.exitCode = 0;
    return;
  }

  try {
    await current.close();
    process.exitCode = 0;
  } catch (error) {
    console.error('[orders-api] graceful shutdown failed', error);
    process.exitCode = 1;
  }
}

async function main(): Promise<void> {
  runningServer = await startServer();

  const address = runningServer.server.address();
  const port =
    typeof address === 'object' && address !== null
      ? address.port
      : runningServer.config.port;

  console.log(
    `[orders-api] listening on port ${port} (${runningServer.config.nodeEnv})`,
  );

  process.once('SIGINT', () => {
    void shutdown('SIGINT');
  });
  process.once('SIGTERM', () => {
    void shutdown('SIGTERM');
  });
}

void main().catch((error: unknown) => {
  console.error('[orders-api] startup failed', error);
  process.exitCode = 1;
});

// === ARCHIVO: infra/versions.tf ===
terraform {
  required_version = ">= 1.9.0, < 2.0.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "= 5.100.0"
    }
  }
}

// === ARCHIVO: infra/providers.tf ===
provider "aws" {
  region = "us-east-1"
}

// === ARCHIVO: infra/variables.tf ===
variable "region" {
  description = "Región de AWS donde se despliega la tabla de órdenes y el resto de la infraestructura del reto."
  type        = string
  default     = "us-east-1"

  validation {
    condition     = can(regex("^[a-z]{2}(-gov)?-[a-z]+-[0-9]$", var.region))
    error_message = "La región debe tener un formato válido de AWS, por ejemplo us-east-1 o eu-west-2."
  }
}

variable "environment" {
  description = "Nombre del entorno de despliegue; se usa en las etiquetas y en el nombre de la tabla."
  type        = string
  default     = "dev"

  validation {
    condition     = contains(["dev", "qa", "staging", "prod"], var.environment)
    error_message = "El entorno debe ser uno de: dev, qa, staging o prod."
  }
}

variable "project_name" {
  description = "Nombre corto del proyecto, aplicado como etiqueta común a todos los recursos creados."
  type        = string
  default     = "orders-crud"

  validation {
    condition     = length(trimspace(var.project_name)) > 0
    error_message = "El nombre del proyecto no puede estar vacío."
  }
}

variable "table_name" {
  description = "Nombre base de la tabla DynamoDB de órdenes; la configuración raíz compone el nombre final por entorno."
  type        = string
  default     = "orders"

  validation {
    condition     = can(regex("^[a-zA-Z0-9_.-]{3,255}$", var.table_name))
    error_message = "El nombre de la tabla debe tener entre 3 y 255 caracteres alfanuméricos, guiones, puntos o guiones bajos."
  }
}

variable "tags" {
  description = "Etiquetas adicionales aportadas por el equipo para el entorno; no deben contener secretos ni datos personales."
  type        = map(string)
  default     = {}
}

// === ARCHIVO: infra/modules/orders_table/main.tf ===
terraform {
  required_version = ">= 1.9.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = ">= 5.0"
    }
  }
}

resource "aws_dynamodb_table" "orders" {
  name         = var.table_name
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "orderId"

  attribute {
    name = "orderId"
    type = "S"
  }

  point_in_time_recovery {
    enabled = var.enable_point_in_time_recovery
  }

  deletion_protection_enabled = var.deletion_protection_enabled

  tags = merge(
    {
      Name        = var.table_name
      Environment = var.environment
      ManagedBy   = "Terraform"
      Domain      = "orders"
    },
    var.tags
  )
}

// === ARCHIVO: infra/modules/orders_table/variables.tf ===
variable "table_name" {
  description = "Nombre definitivo de la tabla DynamoDB de órdenes que crea el módulo; debe ser único dentro de la cuenta y la región."
  type        = string

  validation {
    condition     = can(regex("^[a-zA-Z0-9_.-]{3,255}$", var.table_name))
    error_message = "El nombre de la tabla debe tener entre 3 y 255 caracteres alfanuméricos, guiones, puntos o guiones bajos."
  }
}

variable "environment" {
  description = "Entorno lógico al que pertenece la tabla; se refleja en las etiquetas para facilitar el inventario y el control de costos."
  type        = string

  validation {
    condition     = length(trimspace(var.environment)) > 0
    error_message = "El entorno no puede estar vacío."
  }
}

variable "tags" {
  description = "Mapa de etiquetas adicionales que se combinan con las etiquetas base del módulo; no incluir credenciales ni datos sensibles."
  type        = map(string)
  default     = {}
}

variable "enable_point_in_time_recovery" {
  description = "Habilita la recuperación a un punto en el tiempo para proteger las órdenes ante borrados o escrituras accidentales."
  type        = bool
  default     = false
}

variable "deletion_protection_enabled" {
  description = "Impide que la tabla se elimine por accidente mientras la protección esté activa; conviene habilitarlo en entornos productivos."
  type        = bool
  default     = false
}

// === ARCHIVO: infra/modules/orders_table/outputs.tf ===
output "table_name" {
  description = "Nombre de la tabla DynamoDB de órdenes creada por el módulo; se usa en la configuración de la API CRUD."
  value       = aws_dynamodb_table.orders.name
}

output "table_id" {
  description = "Identificador interno que AWS asigna a la tabla; en DynamoDB coincide normalmente con el nombre."
  value       = aws_dynamodb_table.orders.id
}

output "table_arn" {
  description = "ARN completo de la tabla de órdenes, necesario para construir políticas IAM de mínimo privilegio."
  value       = aws_dynamodb_table.orders.arn
}

output "hash_key" {
  description = "Nombre de la clave de partición de la tabla; la API debe enviar siempre orderId en las operaciones de lectura y escritura."
  value       = aws_dynamodb_table.orders.hash_key
}

output "billing_mode" {
  description = "Modo de facturación efectivo de la tabla; se mantiene en PAY_PER_REQUEST para evitar capacidad aprovisionada."
  value       = aws_dynamodb_table.orders.billing_mode
}

// === ARCHIVO: infra/environments/dev/terraform.tfvars ===
# Valores no sensibles para el entorno de desarrollo del CRUD de órdenes.
# Las credenciales se resuelven fuera de Terraform mediante el proveedor
# estándar de AWS: variables de entorno, perfil compartido o rol de ejecución.

# Debe coincidir con la región efectiva configurada en providers.tf.
region = "us-east-1"

environment  = "dev"
project_name = "orders-crud"

# El nombre debe ser único dentro de la cuenta y la región de AWS.
# Si ya existe una tabla con este nombre, cámbialo antes de ejecutar el plan.
table_name = "orders-crud-dev"

# Etiquetas comunes para inventario, filtrado de costos y operación.
# No incluir secretos, tokens, identificadores personales ni datos de clientes.
tags = {
  Application        = "orders-crud"
  Component          = "orders-api"
  CostCenter         = "engineering-development"
  DataClassification = "internal"
  Environment        = "dev"
  ManagedBy          = "Terraform"
  Owner              = "backend-team"
  Project            = "orders-crud"
  Repository         = "orders-crud-infrastructure"
}

# El contrato raíz vigente expone region, no aws_region. Tampoco declara
# billing_mode: el módulo mantiene PAY_PER_REQUEST como decisión interna.
# Agregar variables no declaradas produciría advertencias durante la validación.

// === ARCHIVO: infra/README.md ===
# Infraestructura del CRUD de órdenes

Esta configuración de Terraform aprovisiona la tabla Amazon DynamoDB utilizada por el CRUD de órdenes. La composición raíz delega la definición del recurso en un módulo reutilizable y mantiene separados los valores propios de cada entorno.

El alcance de este directorio es exclusivamente la infraestructura de persistencia. La API REST, sus validaciones de dominio y sus pruebas se implementan fuera de esta configuración.

## Recursos y convenciones

El módulo modules/orders_table crea una tabla DynamoDB con las siguientes decisiones:

- Clave de partición orderId de tipo String, expuesta por Terraform como tipo S.
- Modo de facturación PAY_PER_REQUEST, sin capacidad de lectura o escritura aprovisionada.
- Sin índices secundarios, streams ni TTL, porque no forman parte de los requisitos actuales.
- Etiquetas derivadas del entorno y del proyecto, combinadas con las etiquetas adicionales recibidas.
- Recuperación a un punto en el tiempo y protección contra eliminación configurables desde el módulo. Sus valores predeterminados son false cuando la composición raíz no los sobrescribe.
- Ninguna credencial, perfil personal ni secreto almacenado en archivos tfvars.

La clave orderId debe ser enviada por la aplicación en todas las operaciones de lectura, actualización y eliminación. La validación del monto y de los estados permitidos pertenece a la capa de aplicación y no se delega en DynamoDB.

## Estructura

    .
    ├── environments/
    │   └── dev/
    │       └── terraform.tfvars
    ├── modules/
    │   └── orders_table/
    │       ├── main.tf
    │       ├── outputs.tf
    │       └── variables.tf
    ├── main.tf
    ├── outputs.tf
    ├── providers.tf
    ├── variables.tf
    ├── versions.tf
    └── README.md

Los archivos de environments contienen únicamente valores de configuración. Los archivos versions.tf y providers.tf fijan las restricciones del proveedor; modules/orders_table contiene el recurso administrado; y la raíz compone el módulo y publica sus salidas.

## Variables del entorno de desarrollo

El archivo environments/dev/terraform.tfvars asigna el contrato vigente de variables.tf:

- region: región lógica de la configuración. El proveedor entregado fija actualmente us-east-1 en providers.tf. Para desplegar en otra región se deben actualizar ambos lugares de forma coherente.
- environment: nombre lógico del entorno; en este archivo es dev.
- project_name: identificador del proyecto, utilizado para mantener nombres y etiquetas consistentes.
- table_name: nombre de la tabla. Debe cumplir las reglas de DynamoDB y ser único dentro de la cuenta y la región.
- tags: mapa de etiquetas adicionales. Solo debe contener metadatos no sensibles.

El contrato raíz utiliza region, no aws_region. Tampoco declara una variable billing_mode: el modo PAY_PER_REQUEST se mantiene dentro del módulo para evitar configuraciones con capacidad aprovisionada accidental. No se deben agregar al tfvars variables que la raíz no haya declarado.

## Requisitos

- Terraform 1.9 o superior, dentro del rango menor que 2.0 admitido por versions.tf.
- Proveedor AWS hashicorp/aws en la versión fijada por el proyecto.
- Credenciales AWS disponibles mediante el mecanismo estándar del entorno de ejecución.
- Permisos IAM para consultar, crear, actualizar, etiquetar y eliminar la tabla, además de administrar sus opciones de recuperación cuando corresponda.

Para una ejecución local se puede utilizar un perfil ya configurado en AWS CLI. El nombre del perfil no debe escribirse en terraform.tfvars. En integración continua se recomienda asumir un rol de corta duración con permisos limitados a esta infraestructura.

## Despliegue

Ejecutar los comandos desde el directorio que contiene main.tf. Primero se inicializan los proveedores y se valida la configuración:

    terraform fmt -check -recursive
    terraform init
    terraform validate

Después se genera un plan usando exclusivamente los valores del entorno de desarrollo:

    terraform plan \
      -var-file=environments/dev/terraform.tfvars \
      -out=tfplan

Revisar que el plan contenga la tabla esperada, la clave orderId, el modo PAY_PER_REQUEST y las etiquetas de desarrollo. Si el resultado es correcto, aplicar ese mismo plan:

    terraform apply tfplan

El archivo tfplan puede contener información del estado y no debe versionarse. Para otro entorno se debe crear su propio directorio bajo environments, con un nombre de tabla y etiquetas diferenciados, y repetir el flujo usando su correspondiente archivo tfvars.

## Salidas disponibles

Después de un apply exitoso, la composición raíz publica:

- orders_table_name: nombre definitivo de la tabla. La aplicación debe usarlo en su configuración de acceso a DynamoDB.
- orders_table_arn: ARN completo de la tabla. Sirve para construir políticas IAM de mínimo privilegio sin recurrir a comodines administrativos.

Pueden consultarse individualmente con:

    terraform output orders_table_name
    terraform output orders_table_arn

El módulo también conserva salidas internas para composición y diagnóstico: table_name, table_id, table_arn, hash_key y billing_mode. Estas salidas permiten verificar el nombre físico, el ARN, la clave de partición efectiva y el modo de facturación.

## Verificación posterior

Confirmar en el plan o en la consola de AWS que la tabla fue creada en la región esperada y que no se habilitaron índices, streams, TTL ni capacidad aprovisionada. La aplicación debe configurarse con el valor de orders_table_name y con credenciales cuyo rol permita únicamente las operaciones DynamoDB necesarias sobre orders_table_arn.

Para un entorno productivo se recomienda habilitar recuperación a un punto en el tiempo y protección contra eliminación desde la composición raíz, además de configurar un backend remoto con cifrado, bloqueo de estado y acceso restringido. Estos controles no requieren almacenar secretos en los archivos tfvars.

## Eliminación

La destrucción elimina la tabla y, con ella, todas las órdenes almacenadas. Antes de ejecutarla se deben revisar el plan, exportar cualquier información que deba conservarse y desactivar la protección contra eliminación si estuviera habilitada:

    terraform destroy -var-file=environments/dev/terraform.tfvars

Este comando debe reservarse para entornos desechables o procesos de retiro expresamente autorizados.

// === ARCHIVO: infra/main.tf ===
# La configuración del proveedor AWS se mantiene en providers.tf para evitar
# definiciones duplicadas; esta raíz únicamente compone la infraestructura.
locals {
  is_protected_environment = contains(["prod", "production"], lower(trimspace(var.environment)))

  base_tags = {
    Project     = var.project_name
    Environment = var.environment
    ManagedBy   = "Terraform"
    Component   = "orders-dynamodb"
    Region      = var.region
  }
}

# El módulo encapsula la tabla de órdenes con clave orderId, esquema mínimo
# y facturación bajo demanda, sin capacidad aprovisionada ni índices adicionales.
module "orders_table" {
  source = "./modules/orders_table"

  table_name  = var.table_name
  environment = var.environment

  tags = merge(
    local.base_tags,
    var.tags,
    {
      Name = var.table_name
    }
  )

  enable_point_in_time_recovery = local.is_protected_environment
  deletion_protection_enabled   = local.is_protected_environment
}

// === ARCHIVO: infra/outputs.tf ===
# Nombre efectivo de la tabla para configurar el repositorio de órdenes.
output "table_name" {
  description = "Nombre de la tabla DynamoDB creada por el módulo orders_table para almacenar las órdenes."
  value       = module.orders_table.table_name
  sensitive   = false
}

# ARN requerido para construir políticas IAM de acceso de mínimo privilegio.
output "table_arn" {
  description = "ARN completo de la tabla de órdenes, utilizable en políticas IAM y referencias de la aplicación."
  value       = module.orders_table.table_arn
  sensitive   = false
}

# Contexto no sensible que facilita identificar el despliegue sin consultar AWS.
output "deployment_context" {
  description = "Información del proyecto, entorno y región asociados a la tabla de órdenes."
  value = {
    project_name = var.project_name
    environment  = var.environment
    region       = var.region
  }
  sensitive = false
}

// === ARCHIVO: docker-compose.yml ===
# Infraestructura local del reto. SOLO desarrollo: credenciales de ejemplo (local-dev-only), puertos en loopback.
# Levantar: docker compose up -d --wait
name: infra-local
services:
  dynamodb-local:
    image: "amazon/dynamodb-local:2.5.2"
    command: ["-jar","DynamoDBLocal.jar","-sharedDb","-inMemory"]
    ports:
      - "127.0.0.1:8000:8000"
    healthcheck:
      test: ["CMD-SHELL","bash -c ':> /dev/tcp/127.0.0.1/8000' || exit 1"]
      interval: 10s
      timeout: 5s
      retries: 10
      start_period: 5s


// === ARCHIVO: infra-local/README.md ===
# Infraestructura local

Servicios de soporte para el reto, definidos en `docker-compose.yml` (raiz del repo).

```bash
docker compose up -d --wait
```

| Servicio | Imagen | Puertos (host) |
|---|---|---|
| DynamoDB Local | `amazon/dynamodb-local:2.5.2` | 8000 |

Credenciales: solo de desarrollo local (`local-dev-only`, `local`). No son secretos ni deben reutilizarse.
Los scripts de `infra-local/` (tablas, topics) se ejecutan con el compose en estado healthy.

Tablas de DynamoDB: `orders` (pk `id`).


// === ARCHIVO: infra-local/dynamodb/create-tables.sh ===
#!/usr/bin/env bash
# Crea las tablas en DynamoDB Local (idempotente). Credenciales dummy: DynamoDB Local no valida firmas.
set -euo pipefail

export AWS_ACCESS_KEY_ID=local
export AWS_SECRET_ACCESS_KEY=local
export AWS_REGION=us-east-1
ENDPOINT="${DYNAMODB_ENDPOINT:-http://localhost:8000}"

create_table() {
  local name="$1" pk="$2" sk="${3:-}"
  if aws dynamodb describe-table --table-name "$name" --endpoint-url "$ENDPOINT" >/dev/null 2>&1; then
    echo "Tabla $name ya existe"
    return
  fi
  local attrs="AttributeName=$pk,AttributeType=S"
  local keys="AttributeName=$pk,KeyType=HASH"
  if [ -n "$sk" ]; then
    attrs="$attrs AttributeName=$sk,AttributeType=S"
    keys="$keys AttributeName=$sk,KeyType=RANGE"
  fi
  # shellcheck disable=SC2086
  aws dynamodb create-table --table-name "$name" --attribute-definitions $attrs --key-schema $keys \
    --billing-mode PAY_PER_REQUEST --endpoint-url "$ENDPOINT" >/dev/null
  echo "Tabla $name creada"
}

create_table "orders" "id"

```
