export type TableProvisioningOperation = 'describe' | 'create' | 'wait' | 'validate' | 'unknown';

export interface TableProvisioningErrorOptions {
  readonly tableName?: string;
  readonly operation?: TableProvisioningOperation;
  readonly retryable?: boolean;
  readonly statusCode?: number;
  readonly code?: string;
  readonly cause?: unknown;
}

export interface TableProvisioningErrorContext {
  readonly tableName?: string;
  readonly operation?: TableProvisioningOperation;
}

const RETRYABLE_ERROR_NAMES = new Set([
  'ThrottlingException',
  'Throttling',
  'ProvisionedThroughputExceededException',
  'RequestLimitExceeded',
  'InternalServerError',
  'Internal Server Error',
  'ServiceUnavailable',
  'ServiceUnavailableException',
  'TimeoutError',
  'RequestTimeout',
  'RequestTimeoutException',
  'NetworkingError',
  'ECONNRESET',
  'ECONNREFUSED',
  'ETIMEDOUT',
  'EPIPE',
  'EAI_AGAIN',
]);

const NON_RETRYABLE_ERROR_NAMES = new Set([
  'ValidationException',
  'AccessDeniedException',
  'UnrecognizedClientException',
  'InvalidSignatureException',
  'ResourceNotFoundException',
  'ResourceInUseException',
]);

/**
 * Error de infraestructura que representa un fallo al comprobar o validar la
 * tabla de ordenes. Conserva el contexto del aprovisionamiento y la causa
 * original del SDK sin exponer credenciales ni detalles sensibles.
 */
export class TableProvisioningError extends Error {
  public readonly tableName?: string;
  public readonly operation: TableProvisioningOperation;
  public readonly retryable: boolean;
  public readonly statusCode?: number;
  public readonly code: string;
  public readonly rootCause?: unknown;

  constructor(message: string, options: TableProvisioningErrorOptions = {}) {
    super(message, options.cause !== undefined ? { cause: options.cause } : undefined);
    Object.setPrototypeOf(this, new.target.prototype);

    this.name = 'TableProvisioningError';
    this.tableName = normalizeTableName(options.tableName);
    this.operation = options.operation ?? 'unknown';
    this.retryable = options.retryable ?? false;
    this.statusCode = normalizeStatusCode(options.statusCode);
    this.code = normalizeCode(options.code) ?? 'TABLE_PROVISIONING_ERROR';
    this.rootCause = options.cause;
  }

  /** Fallo al comprobar el estado de la tabla. */
  static describe(tableName: string, cause?: unknown): TableProvisioningError {
    return new TableProvisioningError(
      `No fue posible comprobar la tabla ${tableName}.`,
      { tableName, operation: 'describe', retryable: isRetryableProvisioningFailure(cause), cause },
    );
  }

  /** Fallo al esperar que la tabla quede activa. */
  static waitUntilActive(tableName: string, cause?: unknown): TableProvisioningError {
    return new TableProvisioningError(
      `La tabla ${tableName} no quedó activa dentro del tiempo esperado.`,
      { tableName, operation: 'wait', retryable: true, cause },
    );
  }

  /** La definición declarada no cumple las claves mínimas esperadas. */
  static invalidDefinition(tableName: string, detail: string): TableProvisioningError {
    return new TableProvisioningError(
      `La definición de la tabla ${tableName} no es válida: ${detail}`,
      { tableName, operation: 'validate', retryable: false, code: 'INVALID_TABLE_DEFINITION' },
    );
  }

  /**
   * Normaliza cualquier error del SDK a un TableProvisioningError. Si el
   * error ya es de este tipo, se devuelve tal cual para no perder contexto.
   */
  static from(error: unknown, context: TableProvisioningErrorContext = {}): TableProvisioningError {
    if (error instanceof TableProvisioningError) {
      return error;
    }

    const operation = context.operation ?? 'unknown';
    const tableName = normalizeTableName(context.tableName);
    const target = tableName ? `la tabla ${tableName}` : 'la tabla de ordenes';
    const detail = readErrorMessage(error);

    return new TableProvisioningError(
      `No fue posible completar la operación ${operation} sobre ${target}.`
        + (detail ? ` Detalle: ${detail}` : ''),
      {
        tableName,
        operation,
        retryable: isRetryableProvisioningFailure(error),
        statusCode: readHttpStatusCode(error),
        code: readErrorName(error),
        cause: error,
      },
    );
  }
}

/** Type guard para consumidores que solo reciben un error desconocido. */
export function isTableProvisioningError(error: unknown): error is TableProvisioningError {
  return error instanceof TableProvisioningError;
}

/**
 * Indica si el fallo es transitorio (conectividad, throttling o error del
 * servicio) y por tanto tiene sentido reintentarlo.
 */
export function isRetryableProvisioningFailure(error: unknown): boolean {
  if (error instanceof TableProvisioningError) {
    return error.retryable;
  }

  const name = readErrorName(error);
  if (!name) {
    return false;
  }
  if (NON_RETRYABLE_ERROR_NAMES.has(name)) {
    return false;
  }
  if (RETRYABLE_ERROR_NAMES.has(name)) {
    return true;
  }

  const statusCode = readHttpStatusCode(error);
  return statusCode !== undefined && (statusCode === 429 || statusCode >= 500);
}

function normalizeTableName(tableName?: string): string | undefined {
  if (typeof tableName !== 'string') {
    return undefined;
  }
  const trimmed = tableName.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function normalizeStatusCode(statusCode?: number): number | undefined {
  return typeof statusCode === 'number' && Number.isInteger(statusCode) ? statusCode : undefined;
}

function normalizeCode(code?: string): string | undefined {
  if (typeof code !== 'string') {
    return undefined;
  }
  const trimmed = code.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function firstNonBlankString(values: readonly unknown[]): string | undefined {
  for (const value of values) {
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }
  return undefined;
}

function readErrorName(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null) {
    return undefined;
  }
  const candidate = error as { name?: unknown; code?: unknown; Code?: unknown; __type?: unknown };
  return firstNonBlankString([candidate.name, candidate.code, candidate.Code, candidate.__type]);
}

function readHttpStatusCode(error: unknown): number | undefined {
  if (typeof error !== 'object' || error === null) {
    return undefined;
  }
  const candidate = error as { $metadata?: unknown; statusCode?: unknown };
  if (typeof candidate.statusCode === 'number' && Number.isInteger(candidate.statusCode)) {
    return candidate.statusCode;
  }
  const metadata = candidate.$metadata;
  if (typeof metadata === 'object' && metadata !== null) {
    const httpStatusCode = (metadata as { httpStatusCode?: unknown }).httpStatusCode;
    if (typeof httpStatusCode === 'number' && Number.isInteger(httpStatusCode)) {
      return httpStatusCode;
    }
  }
  return undefined;
}

function readErrorMessage(error: unknown): string | undefined {
  if (error instanceof Error) {
    return firstNonBlankString([error.message]);
  }
  if (typeof error === 'string') {
    return firstNonBlankString([error]);
  }
  return undefined;
}