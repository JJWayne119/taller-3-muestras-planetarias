import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { CreateSampleDto } from './dto/create-sample.dto.js';
import { UpdateSampleDto } from './dto/update-sample.dto.js';
import { PlanetarySample } from './entities/sample.entity.js';
import {
  ExplorationSector,
  SampleProperty,
  SampleStatus,
} from './enums/sample.enums.js';
/**
 * Servicio encargado de gestionar el catálogo de muestras geológicas
 * y anomalías biológicas planetarias.
 */
@Injectable()
export class SamplesService {
  private readonly logger = new Logger(SamplesService.name);

  private samples: PlanetarySample[] = [
    {
      id: 'SMP-001',
      title: 'Cristal Basáltico Luminiscente',
      description: 'Formación cristalina con emisión débil detectada en grieta térmica.',
      status: SampleStatus.SCANNING,
      properties: [SampleProperty.CRYSTALLINE, SampleProperty.VOLATILE],
      collectedAt: '2026-12-10',
      sector: ExplorationSector.CRATER_NORTE,
    },
    {
      id: 'SMP-002',
      title: 'Filamento Biológico Subterráneo',
      description: 'Estructura orgánica filamentosa hallada cerca de veta mineral.',
      status: SampleStatus.QUARANTINED,
      properties: [SampleProperty.ORGANIC],
      collectedAt: '2026-12-12',
      sector: ExplorationSector.SUBSUELO_ALPHA,
    },
  ];

  /**
   * Retorna todas las muestras registradas en el sistema.
   * @returns Lista completa de muestras planetarias.
   */
  findAll(): PlanetarySample[] {
    this.logger.log(`Consultando catálogo completo (${this.samples.length} registros)`);
    return this.samples;
  }

  /**
   * Busca una muestra por su identificador único.
   * @param id Identificador único de la muestra.
   * @returns La muestra encontrada.
   */
  findOne(id: string): PlanetarySample {
    const sample = this.samples.find((item) => item.id === id);
    if (!sample) {
      this.logger.warn(`Muestra no encontrada con ID: ${id}`);
      throw new NotFoundException(`No existe una muestra con el ID "${id}"`);
    }
    return sample;
  }

  /**
   * Registra una nueva muestra o anomalía planetaria.
   * @param createSampleDto Datos validados para crear la muestra.
   * @returns La muestra recién creada.
   */
  create(createSampleDto: CreateSampleDto): PlanetarySample {
    const newSample: PlanetarySample = {
      id: `SMP-${randomUUID().slice(0, 8).toUpperCase()}`,
      title: createSampleDto.title,
      description: createSampleDto.description,
      status: createSampleDto.status,
      properties: [...createSampleDto.properties],
      collectedAt: createSampleDto.collectedAt,
      sector: createSampleDto.sector,
    };
    this.samples.push(newSample);
    this.logger.log(`Muestra creada con ID: ${newSample.id}`);
    return newSample;
  }

  /**
   * Actualiza los datos de una muestra existente.
   * @param id Identificador único de la muestra a editar.
   * @param updateSampleDto Campos a modificar.
   * @returns La muestra actualizada.
   */
  update(id: string, updateSampleDto: UpdateSampleDto): PlanetarySample {
    const current = this.findOne(id);
    // El id nunca se modifica: solo se copian los campos editables recibidos.
    const updated: PlanetarySample = {
      id: current.id,
      title: updateSampleDto.title ?? current.title,
      description: updateSampleDto.description ?? current.description,
      status: updateSampleDto.status ?? current.status,
      properties: updateSampleDto.properties
        ? [...updateSampleDto.properties]
        : current.properties,
      collectedAt: updateSampleDto.collectedAt ?? current.collectedAt,
      sector: updateSampleDto.sector ?? current.sector,
    };

    this.samples = this.samples.map((item) => (item.id === id ? updated : item));
    this.logger.log(`Muestra actualizada con ID: ${id}`);
    return updated;
  }

  /**
   * Elimina una muestra del catálogo según su identificador único.
   * @param id Identificador único de la muestra a eliminar.
   * @returns La muestra eliminada.
   */
  remove(id: string): PlanetarySample {
    const target = this.findOne(id);
    this.samples = this.samples.filter((item) => item.id !== id);
    this.logger.log(`Muestra eliminada con ID: ${id}`);
    return target;
  }
}