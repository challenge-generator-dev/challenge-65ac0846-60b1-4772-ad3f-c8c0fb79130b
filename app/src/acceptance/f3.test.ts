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