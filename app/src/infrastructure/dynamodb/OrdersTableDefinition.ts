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