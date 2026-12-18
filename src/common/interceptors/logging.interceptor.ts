import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { GqlContextType, GqlExecutionContext } from '@nestjs/graphql';
import { Observable, catchError, tap, throwError } from 'rxjs';

/**
 * Interceptor global de auditoría y rendimiento (aspecto AOP de logging).
 *
 * Envuelve cada petición REST y cada operación GraphQL sin tocar los
 * controladores ni los resolvers: registra la operación, su duración y si
 * terminó bien o falló. El detalle del error lo registra el
 * `AllExceptionsFilter`.
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  /**
   * Intercepta la ejecución del manejador, mide la duración y registra el resultado.
   * @param context Contexto de ejecución (HTTP o GraphQL).
   * @param next Manejador siguiente en la cadena.
   * @returns El mismo flujo de respuesta, sin modificar.
   */
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const start = Date.now();
    const { channel, operation } = this.resolveOperation(context);

    return next.handle().pipe(
      tap(() => {
        this.logger.log(`[${channel}] ${operation} -> OK (${Date.now() - start}ms)`);
      }),
      catchError((err: unknown) => {
        this.logger.warn(`[${channel}] ${operation} -> FALLÓ (${Date.now() - start}ms)`);
        return throwError(() => err);
      }),
    );
  }

  /**
   * Identifica si la llamada proviene de REST o de GraphQL y el nombre de la operación.
   * @param context Contexto de ejecución.
   * @returns Canal (REST/GraphQL) y operación (p. ej. "GET /samples" o "Mutation.createSample").
   */
  private resolveOperation(context: ExecutionContext): {
    channel: string;
    operation: string;
  } {
    if (context.getType<GqlContextType>() === 'graphql') {
      const info = GqlExecutionContext.create(context).getInfo();
      const parent = info?.parentType?.name ?? 'GraphQL';
      const field = info?.fieldName ?? context.getHandler().name;
      return { channel: 'GraphQL', operation: `${parent}.${field}` };
    }

    const req = context.switchToHttp().getRequest<{ method?: string; url?: string }>();
    return {
      channel: 'REST',
      operation: `${req?.method ?? 'HTTP'} ${req?.url ?? context.getHandler().name}`,
    };
  }
}
