import { InputType, PartialType } from '@nestjs/graphql';
import { CreateSampleDto } from './create-sample.dto.js';

/**
 * Datos permitidos para actualizar una muestra o anomalía existente.
 * Todos los campos de {@link CreateSampleDto} son opcionales; el identificador
 * no se puede modificar (viaja en la ruta REST o en el argumento `id` de GraphQL).
 */
@InputType()
export class UpdateSampleDto extends PartialType(CreateSampleDto) {}
