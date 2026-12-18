import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CreateSampleDto } from './dto/create-sample.dto.js';
import { UpdateSampleDto } from './dto/update-sample.dto.js';
import { PlanetarySample } from './entities/sample.entity.js';
import { SamplesService } from './samples.service.js';

/**
 * Controlador REST para gestionar muestras geológicas y anomalías biológicas.
 */
@Controller('samples')
export class SamplesController {
  constructor(private readonly samplesService: SamplesService) {}

  /**
   * Obtiene todas las muestras registradas.
   * @returns Arreglo de muestras planetarias.
   */
  @Get()
  findAll(): PlanetarySample[] {
    return this.samplesService.findAll();
  }

  /**
   * Consulta una muestra específica por su ID.
   * @param id Identificador único de la muestra.
   * @returns Muestra correspondiente al ID.
   */
  @Get(':id')
  findOne(@Param('id') id: string): PlanetarySample {
    return this.samplesService.findOne(id);
  }

  /**
   * Crea una nueva muestra o anomalía.
   * @param createSampleDto Datos validados de creación.
   * @returns Muestra creada con su ID asignado.
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createSampleDto: CreateSampleDto): PlanetarySample {
    return this.samplesService.create(createSampleDto);
  }

  /**
   * Actualiza parcial o totalmente una muestra existente.
   * @param id Identificador único de la muestra.
   * @param updateSampleDto Campos a actualizar.
   * @returns Muestra actualizada.
   */
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateSampleDto: UpdateSampleDto,
  ): PlanetarySample {
    return this.samplesService.update(id, updateSampleDto);
  }

  /**
   * Elimina una muestra por su ID.
   * @param id Identificador único de la muestra.
   * @returns Muestra eliminada.
   */
  @Delete(':id')
  remove(@Param('id') id: string): PlanetarySample {
    return this.samplesService.remove(id);
  }
}