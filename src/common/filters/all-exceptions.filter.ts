import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { GqlArgumentsHost, GqlContextType } from '@nestjs/graphql';
import type { Request, Response } from 'express';
import { GraphQLError, GraphQLResolveInfo } from 'graphql';

/**
 * Forma uniforme de un error, compartida por REST y GraphQL.
 */
export interface NormalizedError {
  /** Código HTTP equivalente (400, 404, 500...). */
  statusCode: number;
  /** Nombre corto del error (p. ej. "Bad Request"). */
  error: string;
  /** Mensaje o lista de mensajes de validación. */
  message: string | string[];
}

/**
 * Filtro global de excepciones (aspecto AOP de manejo de errores).
 *
 * Centraliza en un solo lugar lo que de otro modo se repetiría en cada
 * controlador o resolver:
 * - Registra cada error con el `Logger` de Nest (warn para 4xx, error para 5xx).
 * - Responde siempre con la misma forma: `{ statusCode, error, message, path, timestamp }`
 *   en REST, y un `GraphQLError` con esos mismos datos en `extensions` en GraphQL.
 * - Oculta los detalles internos de errores no controlados (sin stacktrace al cliente).
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  /**
   * Punto de entrada del filtro: detecta el canal (REST o GraphQL) y responde.
   * @param exception Excepción lanzada por cualquier capa de la aplicación.
   * @param host Contexto de ejecución de Nest.
   * @returns En GraphQL, el `GraphQLError` que Apollo enviará al cliente; en REST, nada.
   */
  catch(exception: unknown, host: ArgumentsHost): GraphQLError | void {
    const normalized = this.normalize(exception);

    if (host.getType<GqlContextType>() === 'graphql') {
      const info = GqlArgumentsHost.create(host).getInfo<GraphQLResolveInfo>();
      const operation = `${info?.parentType?.name ?? 'GraphQL'}.${info?.fieldName ?? '?'}`;
      this.log('GraphQL', operation, normalized, exception);
      return this.toGraphQLError(normalized);
    }

    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();
    this.log('REST', `${request.method} ${request.url}`, normalized, exception);
    response.status(normalized.statusCode).json({
      ...normalized,
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Convierte cualquier excepción en un {@link NormalizedError}.
   * @param exception Excepción original.
   * @returns Datos uniformes del error.
   */
  private normalize(exception: unknown): NormalizedError {
    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const body = exception.getResponse();
      if (typeof body === 'string') {
        return { statusCode, error: exception.name, message: body };
      }
      const { message, error } = body as { message?: string | string[]; error?: string };
      return {
        statusCode,
        error: error ?? exception.name,
        message: message ?? exception.message,
      };
    }
    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: 'Internal Server Error',
      message: 'Error interno del servidor',
    };
  }

  /**
   * Registra el error con el nivel adecuado según su código.
   * @param channel Canal de la petición (REST o GraphQL).
   * @param operation Ruta u operación que falló.
   * @param error Error normalizado.
   * @param exception Excepción original (para el stack de errores 5xx).
   */
  private log(
    channel: string,
    operation: string,
    error: NormalizedError,
    exception: unknown,
  ): void {
    const text = Array.isArray(error.message) ? error.message.join('; ') : error.message;
    const line = `[${channel}] ${operation} -> ${error.statusCode} ${error.error}: ${text}`;
    if (error.statusCode >= 500) {
      this.logger.error(line, exception instanceof Error ? exception.stack : undefined);
    } else {
      this.logger.warn(line);
    }
  }

  /**
   * Construye el error GraphQL con el mismo contenido que la respuesta REST.
   * @param error Error normalizado.
   * @returns Error GraphQL con `extensions.code`, `statusCode`, `error` y `message`.
   */
  private toGraphQLError(error: NormalizedError): GraphQLError {
    const text = Array.isArray(error.message) ? error.message.join('; ') : error.message;
    const code = (HttpStatus[error.statusCode] as string | undefined) ?? 'INTERNAL_SERVER_ERROR';
    return new GraphQLError(text, {
      extensions: {
        code,
        statusCode: error.statusCode,
        error: error.error,
        message: error.message,
      },
    });
  }
}
