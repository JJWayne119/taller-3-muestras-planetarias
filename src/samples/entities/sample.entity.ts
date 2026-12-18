import { Field, ID, ObjectType } from '@nestjs/graphql';
import {
  ExplorationSector,
  SampleProperty,
  SampleStatus,
} from '../enums/sample.enums.js';

/**
 * Entidad que modela una muestra geológica o anomalía biológica.
 */
@ObjectType()
export class PlanetarySample {
  /** Identificador único de la muestra. */
  @Field(() => ID)
  id: string;

  /** Título de la muestra o anomalía. */
  @Field()
  title: string;

  /** Descripción detallada del hallazgo. */
  @Field()
  description: string;

  /** Estado actual de la muestra. */
  @Field(() => SampleStatus)
  status: SampleStatus;

  /** Propiedades detectadas en la muestra. */
  @Field(() => [SampleProperty])
  properties: SampleProperty[];

  /** Fecha de recolección de la muestra. */
  @Field()
  collectedAt: string;

  /** Sector o bioma donde se recolectó. */
  @Field(() => ExplorationSector)
  sector: ExplorationSector;
}