import type { Order } from '../models/Order';
import type { OrdersPage } from '../models/OrdersPage';

export interface ListOrdersCriteria {
  limit: number;
  cursor?: string;
}

/**
 * Puerto requerido por los casos de uso para persistir y consultar ordenes.
 * Las implementaciones deben traducir los fallos del proveedor a los errores
 * del dominio en lugar de filtrar excepciones propias de infraestructura.
 */
export interface OrderRepository {
  /**
   * Crea una orden nueva. Debe fallar si el identificador ya existe.
   */
  create(order: Order): Promise<void>;

  /**
   * Devuelve la orden solicitada o null cuando no existe.
   */
  findById(orderId: string): Promise<Order | null>;

  /**
   * Devuelve una página acotada de ordenes y, cuando existan más resultados,
   * un cursor opaco para continuar la lectura.
   */
  list(limit: number, cursor?: string): Promise<OrdersPage>;

  /**
   * Reemplaza los datos modificables de una orden existente.
   */
  update(order: Order): Promise<void>;

  /**
   * Elimina una orden existente sin exponer errores del proveedor.
   */
  delete(orderId: string): Promise<void>;
}

export type OrderRepositoryPort = OrderRepository;