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