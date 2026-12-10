import type { NextFunction, Request, Response } from 'express';
import {
  DomainError,
  InvalidOrderError,
  OrderNotFoundError,
} from '../../domain/errors/DomainErrors';
import { TableProvisioningError } from '../dynamodb/TableProvisioningError';

export interface HttpErrorResponse {
  code: string;
  message: string;
  details?: string[];
}

export interface NormalizedHttpError {
  status: number;
  body: HttpErrorResponse;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function firstNumber(candidates: unknown[]): number | undefined {
  for (const candidate of candidates) {
    if (typeof candidate === 'number' && Number.isInteger(candidate)) {
      return candidate;
    }
  }

  return undefined;
}

function normalizeStatus(value: unknown): number {
  const status = isRecord(value)
    ? firstNumber([value.statusCode, value.status])
    : undefined;

  if (status !== undefined && status >= 400 && status <= 599) {
    return status;
  }

  return 500;
}

function normalizeDetails(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) {
    return undefined;
  }

  const details = value.filter(
    (detail): detail is string =>
      typeof detail === 'string' && detail.trim().length > 0,
  );

  return details.length > 0 ? details : undefined;
}

function isMalformedJson(error: unknown): boolean {
  return (
    error instanceof SyntaxError &&
    isRecord(error) &&
    error.status === 400 &&
    'body' in error
  );
}

function readClientStatus(error: unknown): number | undefined {
  if (!isRecord(error)) {
    return undefined;
  }

  const status = firstNumber([error.statusCode, error.status]);
  return status !== undefined && status >= 400 && status < 500
    ? status
    : undefined;
}

function codeForStatus(status: number): string {
  switch (status) {
    case 400:
      return 'BAD_REQUEST';
    case 401:
      return 'UNAUTHORIZED';
    case 403:
      return 'FORBIDDEN';
    case 404:
      return 'NOT_FOUND';
    case 409:
      return 'CONFLICT';
    case 413:
      return 'PAYLOAD_TOO_LARGE';
    case 415:
      return 'UNSUPPORTED_MEDIA_TYPE';
    case 429:
      return 'TOO_MANY_REQUESTS';
    case 503:
      return 'SERVICE_UNAVAILABLE';
    default:
      return status >= 500 ? 'INTERNAL_ERROR' : 'REQUEST_ERROR';
  }
}

function serverErrorMessage(status: number): string {
  return status === 503
    ? 'El servicio no está disponible temporalmente. Intente nuevamente.'
    : 'Ocurrió un error interno al procesar la solicitud.';
}

function fromDomainError(error: DomainError): NormalizedHttpError {
  const status = normalizeStatus(error);

  if (status >= 500) {
    return {
      status,
      body: {
        code: codeForStatus(status),
        message: serverErrorMessage(status),
      },
    };
  }

  const details = normalizeDetails(error.details);
  return {
    status,
    body: {
      code: error.code || codeForStatus(status),
      message: error.message,
      ...(details ? { details } : {}),
    },
  };
}

/**
 * Convierte cualquier error en el contrato HTTP uniforme sin exponer causas,
 * mensajes ni trazas internas cuando la falla pertenece al servidor.
 */
export function normalizeHttpError(error: unknown): NormalizedHttpError {
  if (error instanceof TableProvisioningError) {
    return {
      status: 503,
      body: {
        code: 'SERVICE_UNAVAILABLE',
        message: serverErrorMessage(503),
      },
    };
  }

  if (
    error instanceof OrderNotFoundError ||
    error instanceof InvalidOrderError ||
    error instanceof DomainError
  ) {
    return fromDomainError(error);
  }

  if (isMalformedJson(error)) {
    return {
      status: 400,
      body: {
        code: 'INVALID_JSON',
        message: 'El cuerpo de la solicitud no contiene JSON válido.',
      },
    };
  }

  const clientStatus = readClientStatus(error);
  if (clientStatus !== undefined) {
    return {
      status: clientStatus,
      body: {
        code: codeForStatus(clientStatus),
        message:
          clientStatus === 404
            ? 'El recurso solicitado no existe.'
            : 'La solicitud no pudo ser procesada.',
      },
    };
  }

  return {
    status: 500,
    body: {
      code: 'INTERNAL_ERROR',
      message: serverErrorMessage(500),
    },
  };
}

function sendJson(
  response: Response,
  status: number,
  body: HttpErrorResponse,
): void {
  response.statusCode = status;
  response.json(body);
}

export function notFoundHandler(
  _request: Request,
  response: Response,
): void {
  sendJson(response, 404, {
    code: 'NOT_FOUND',
    message: 'La ruta solicitada no existe.',
  });
}

export function errorHandler(
  error: unknown,
  _request: Request,
  response: Response,
  next: NextFunction,
): void {
  if (response.headersSent) {
    next(error);
    return;
  }

  const normalized = normalizeHttpError(error);

  if (normalized.status >= 500) {
    console.error('[orders-api] request failed', error);
  }

  sendJson(response, normalized.status, normalized.body);
}

export default errorHandler;