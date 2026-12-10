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