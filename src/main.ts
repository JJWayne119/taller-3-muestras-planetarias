import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter.js';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor.js';

/**
 * Inicializa la aplicación NestJS y registra los aspectos globales (AOP):
 * - `ValidationPipe`: valida y transforma los datos de entrada.
 * - `LoggingInterceptor`: registra cada operación y su duración.
 * - `AllExceptionsFilter`: registra los errores y uniforma las respuestas.
 * @returns Promesa que se resuelve cuando el servidor está escuchando.
 */
async function bootstrap(): Promise<void> {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalInterceptors(new LoggingInterceptor());
  app.useGlobalFilters(new AllExceptionsFilter());
  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  logger.log(`Servidor listo en http://localhost:${port} (REST: /samples, GraphQL: /graphql)`);
}

bootstrap().catch((err: unknown) => {
  new Logger('Bootstrap').error('No se pudo iniciar el servidor', err instanceof Error ? err.stack : String(err));
  process.exit(1);
});
