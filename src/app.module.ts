import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { SamplesModule } from './samples/samples.module.js';

/**
 * Módulo raíz de la aplicación NestJS.
 *
 * - Sirve la interfaz web estática ubicada en `public/` (raíz del proyecto).
 * - Expone la API GraphQL (code-first) en `/graphql` con GraphiQL habilitado.
 * - Importa el módulo de dominio de muestras (REST + GraphQL).
 */
@Module({
  imports: [
    ServeStaticModule.forRoot({
      // En runtime este archivo vive en dist/, por eso se sube un solo nivel.
      rootPath: join(import.meta.dirname, '..', 'public'),
      exclude: ['/graphql', '/samples{/*path}'],
    }),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      graphiql: true,
      includeStacktraceInErrorResponses: false,
    }),
    SamplesModule,
  ],
})
export class AppModule {}
