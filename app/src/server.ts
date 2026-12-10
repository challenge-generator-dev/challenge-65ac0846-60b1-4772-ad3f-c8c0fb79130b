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