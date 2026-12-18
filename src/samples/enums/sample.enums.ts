import { registerEnumType } from '@nestjs/graphql';

/**
 * Estados operativos de una muestra o anomalía planetaria.
 */
export enum SampleStatus {
  QUARANTINED = 'Quarantined',
  SCANNING = 'Scanning',
  CATALOGED = 'Cataloged',
  DECOMMISSIONED = 'Decommissioned',
}

/**
 * Propiedades detectadas durante el análisis de la muestra.
 */
export enum SampleProperty {
  RADIOACTIVE = 'Radioactive',
  ORGANIC = 'Organic',
  CRYSTALLINE = 'Crystalline',
  VOLATILE = 'Volatile',
}

/**
 * Sectores o biomas de exploración habilitados.
 */
export enum ExplorationSector {
  CRATER_NORTE = 'Cráter Norte',
  SUBSUELO_ALPHA = 'Subsuelo Alpha',
  ZONA_ABISAL = 'Zona Abisal',
}

registerEnumType(SampleStatus, { name: 'SampleStatus' });
registerEnumType(SampleProperty, { name: 'SampleProperty' });
registerEnumType(ExplorationSector, { name: 'ExplorationSector' });