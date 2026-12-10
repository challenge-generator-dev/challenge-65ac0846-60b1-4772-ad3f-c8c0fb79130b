import type { Order } from '../models/Order';
import type {
  CreateOrderRequest,
  ListOrdersQuery,
  UpdateOrderRequest,
} from '../models/OrderRequests';
import type { OrdersPage } from '../models/OrdersPage';

/**
 * Puerto de entrada que expone los casos de uso de ordenes a los adaptadores
 * externos. La capa HTTP depende de este contrato y nunca del repositorio.
 */
export interface OrderUseCases {
  create(input: CreateOrderRequest): Promise<Order>;

  getById(orderId: string): Promise<Order>;

  list(query?: ListOrdersQuery): Promise<OrdersPage>;

  update(orderId: string, input: UpdateOrderRequest): Promise<Order>;

  remove(orderId: string): Promise<void>;
}

export type OrderUseCasesPort = OrderUseCases;