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