import { Module } from '@nestjs/common';
import { SamplesController } from './samples.controller.js';
import { SamplesResolver } from './samples.resolver.js';
import { SamplesService } from './samples.service.js';

/**
 * Módulo de dominio para muestras geológicas y anomalías biológicas.
 *
 * - `SamplesService`: lógica del catálogo (en memoria).
 * - `SamplesController`: API REST en `/samples`.
 * - `SamplesResolver`: API GraphQL (queries y mutations).
 */
@Module({
  controllers: [SamplesController],
  providers: [SamplesService, SamplesResolver],
  exports: [SamplesService],
})
export class SamplesModule {}
