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