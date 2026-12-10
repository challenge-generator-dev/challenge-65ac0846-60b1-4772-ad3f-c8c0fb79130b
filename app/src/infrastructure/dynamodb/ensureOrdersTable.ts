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