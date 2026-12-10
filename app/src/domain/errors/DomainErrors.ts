export class DomainError extends Error {
  public readonly code: string;
  public readonly statusCode: number;
  public readonly status: number;
  public readonly details?: string[];

  constructor(
    code: string,
    message: string,
    statusCode = 400,
    details?: string[],
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = new.target.name;
    this.code = code;
    this.statusCode = statusCode;
    this.status = statusCode;
    this.details = details ? [...details] : undefined;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class ValidationError extends DomainError {
  constructor(
    message = 'La solicitud no cumple las reglas de validación.',
    details: string[] | string = [],
    code = 'VALIDATION_ERROR',
  ) {
    super(code, message, 400, Array.isArray(details) ? details : [details]);
  }
}

export class InvalidOrderError extends ValidationError {
  constructor(
    message = 'La orden no cumple las reglas del dominio.',
    details: string[] | string = [],
  ) {
    super(message, details, 'INVALID_ORDER');
  }
}

export class InvalidOrderStatusError extends ValidationError {
  constructor(status?: unknown) {
    const received = status === undefined ? 'no informado' : String(status);
    super(
      `El estado "${received}" no es válido para una orden.`,
      ['Estados permitidos: pendiente, procesado, cancelado.'],
      'INVALID_ORDER_STATUS',
    );
  }
}

export class InvalidOrderTotalError extends ValidationError {
  constructor(total?: unknown) {
    const received = total === undefined ? 'no informado' : String(total);
    super(
      `El monto total "${received}" no es válido.`,
      ['El total debe ser un número finito mayor o igual que cero.'],
      'INVALID_ORDER_TOTAL',
    );
  }
}

export class InvalidCursorError extends ValidationError {
  constructor(message = 'El cursor de paginación no es válido o ha expirado.') {
    super(message, [], 'INVALID_CURSOR');
  }
}

export class OrderNotFoundError extends DomainError {
  constructor(orderId = 'desconocida') {
    super('ORDER_NOT_FOUND', `La orden "${orderId}" no existe.`, 404);
  }
}

export class OrderAlreadyExistsError extends DomainError {
  constructor(orderId = 'desconocida') {
    super(
      'ORDER_ALREADY_EXISTS',
      `Ya existe una orden con el identificador "${orderId}".`,
      409,
    );
  }
}

export class PersistenceError extends DomainError {
  constructor(
    message = 'No fue posible completar la operación de persistencia.',
    cause?: unknown,
    code = 'PERSISTENCE_ERROR',
  ) {
    super(
      code,
      message,
      500,
      undefined,
      cause === undefined ? undefined : { cause },
    );
  }
}

export class OrderPersistenceError extends PersistenceError {
  constructor(operation: string, cause?: unknown) {
    super(
      `No fue posible ${operation} la orden en el repositorio.`,
      cause,
      'ORDER_PERSISTENCE_ERROR',
    );
  }
}

export {
  OrderAlreadyExistsError as DuplicateOrderError,
  OrderAlreadyExistsError as OrderConflictError,
  OrderNotFoundError as NotFoundError,
  PersistenceError as RepositoryError,
};