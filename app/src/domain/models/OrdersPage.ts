import type { Order } from './Order';

export interface OrdersPage {
  items: Order[];
  nextCursor?: string;
}

export type PaginatedOrders = OrdersPage;
export type OrderPage = OrdersPage;

export interface PagePosition {
  limit: number;
  cursor?: string;
}

export function createOrdersPage(
  items: readonly Order[],
  nextCursor?: string,
): OrdersPage {
  const page: OrdersPage = {
    items: [...items],
  };

  if (typeof nextCursor === 'string' && nextCursor.trim().length > 0) {
    page.nextCursor = nextCursor;
  }

  return page;
}

export function emptyOrdersPage(): OrdersPage {
  return { items: [] };
}

export function hasNextCursor(page: OrdersPage): boolean {
  return typeof page.nextCursor === 'string' && page.nextCursor.length > 0;
}