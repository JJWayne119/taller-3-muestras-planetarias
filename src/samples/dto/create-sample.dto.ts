import { Field, InputType } from '@nestjs/graphql';
import {
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsString,
  Matches,
} from 'class-validator';
import {
  ExplorationSector,
  SampleProperty,
  SampleStatus,
} from '../enums/sample.enums.js';

/**
 * Datos requeridos para registrar una nueva muestra o anomalía planetaria.
 */
@InputType()
export class CreateSampleDto {
  /** Título de la muestra o anomalía. */
  @Field()
  @IsString()
  @IsNotEmpty()
  title: string;

  /** Descripción detallada del hallazgo. */
  @Field()
  @IsString()
  @IsNotEmpty()
  description: string;

  /** Estado actual asignado a la muestra. */
  @Field(() => SampleStatus)
  @IsEnum(SampleStatus)
  status: SampleStatus;

  /** Lista de propiedades científicas detectadas. */
  @Field(() => [SampleProperty])
  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsEnum(SampleProperty, { each: true })
  properties: SampleProperty[];

  /** Fecha de recolección de la muestra, en formato ISO 8601 `YYYY-MM-DD`. */
  @Field()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'collectedAt debe tener el formato YYYY-MM-DD',
  })
  @IsDateString({ strict: true }, { message: 'collectedAt debe ser una fecha válida' })
  collectedAt: string;

  /** Sector o bioma de exploración donde se halló. */
  @Field(() => ExplorationSector)
  @IsEnum(ExplorationSector)
  sector: ExplorationSector;
}