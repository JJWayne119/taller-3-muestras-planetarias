import { NotFoundException } from '@nestjs/common';
import { SamplesService } from './samples.service.js';
import {
  ExplorationSector,
  SampleProperty,
  SampleStatus,
} from './enums/sample.enums.js';

describe('SamplesService', () => {
  let service: SamplesService;

  beforeEach(() => {
    service = new SamplesService();
  });

  it('crea, edita y elimina una muestra', () => {
    const created = service.create({
      title: 'Prueba',
      description: 'Desc',
      status: SampleStatus.QUARANTINED,
      properties: [SampleProperty.ORGANIC],
      collectedAt: '2026-12-15',
      sector: ExplorationSector.ZONA_ABISAL,
    });
    expect(service.findOne(created.id).title).toBe('Prueba');

    const updated = service.update(created.id, { status: SampleStatus.CATALOGED });
    expect(updated.status).toBe(SampleStatus.CATALOGED);
    expect(updated.id).toBe(created.id);

    service.remove(created.id);
    expect(() => service.findOne(created.id)).toThrow(NotFoundException);
  });
});
