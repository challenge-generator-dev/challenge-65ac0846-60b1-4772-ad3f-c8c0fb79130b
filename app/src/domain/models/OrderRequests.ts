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