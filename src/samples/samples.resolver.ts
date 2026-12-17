import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CreateSampleDto } from './dto/create-sample.dto.js';
import { UpdateSampleDto } from './dto/update-sample.dto.js';
import { PlanetarySample } from './entities/sample.entity.js';
import { SamplesService } from './samples.service.js';
/**
 * Resolver de GraphQL para consultas y mutaciones del catálogo de muestras.
 */
@Resolver(() => PlanetarySample)
export class SamplesResolver {
  constructor(private readonly samplesService: SamplesService) {}

  /**
   * Consulta todas las muestras planetarias.
   * @returns Lista de muestras registradas.
   */
  @Query(() => [PlanetarySample], { name: 'samples' })
  findAll(): PlanetarySample[] {
    return this.samplesService.findAll();
  }

  /**
   * Consulta una muestra por su identificador único.
   * @param id Identificador de la muestra.
   * @returns Muestra encontrada.
   */
  @Query(() => PlanetarySample, { name: 'sample' })
  findOne(@Args('id', { type: () => ID }) id: string): PlanetarySample {
    return this.samplesService.findOne(id);
  }

  /**
   * Registra una nueva muestra mediante mutación GraphQL.
   * @param input Datos de entrada validados.
   * @returns Muestra creada.
   */
  @Mutation(() => PlanetarySample)
  createSample(@Args('input') input: CreateSampleDto): PlanetarySample {
    return this.samplesService.create(input);
  }

  /**
   * Actualiza una muestra existente mediante mutación GraphQL.
   * @param id Identificador de la muestra a modificar.
   * @param input Datos a actualizar.
   * @returns Muestra actualizada.
   */
  @Mutation(() => PlanetarySample)
  updateSample(
    @Args('id', { type: () => ID }) id: string,
    @Args('input') input: UpdateSampleDto,
  ): PlanetarySample {
    return this.samplesService.update(id, input);
  }

  /**
   * Elimina una muestra mediante mutación GraphQL.
   * @param id Identificador de la muestra a eliminar.
   * @returns Muestra eliminada.
   */
  @Mutation(() => PlanetarySample)
  removeSample(@Args('id', { type: () => ID }) id: string): PlanetarySample {
    return this.samplesService.remove(id);
  }
}