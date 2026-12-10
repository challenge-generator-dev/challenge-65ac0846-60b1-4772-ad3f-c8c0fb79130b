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