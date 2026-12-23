import { describe, it, expect } from 'vitest';
import { resolveZones, toggleZone, zoneLabel } from '../zones.js';

describe('resolveZones', () => {
  it('supports the original single-entity config', () =>
    expect(resolveZones({ entity: 'climate.a' })).toEqual([{ entity: 'climate.a' }]));
  it('accepts strings and objects, in order', () =>
    expect(resolveZones({ entities: ['climate.a', { entity: 'climate.b', name: 'B', min_temp: 50 }] }))
      .toEqual([{ entity: 'climate.a' }, { entity: 'climate.b', name: 'B', min_temp: 50 }]));
  it('prefers entities over entity', () =>
    expect(resolveZones({ entity: 'climate.x', entities: ['climate.a'] })).toEqual([{ entity: 'climate.a' }]));
  it('drops duplicates and blanks', () =>
    expect(resolveZones({ entities: ['climate.a', '', 'climate.a'] })).toEqual([{ entity: 'climate.a' }]));
  it('falls back to entity when entities is empty', () =>
    expect(resolveZones({ entity: 'climate.a', entities: [] })).toEqual([{ entity: 'climate.a' }]));
  it('returns nothing when unconfigured', () => expect(resolveZones({})).toEqual([]));
});

describe('zoneLabel', () => {
  it('prefers name, then friendly name, then entity id', () => {
    expect(zoneLabel({ entity: 'climate.a', name: 'Main' }, 'Friendly')).toBe('Main');
    expect(zoneLabel({ entity: 'climate.a' }, 'Friendly')).toBe('Friendly');
    expect(zoneLabel({ entity: 'climate.guest_room' })).toBe('guest room');
  });
});

describe('toggleZone', () => {
  it('migrates a single-entity config when adding a zone', () =>
    expect(toggleZone({ entity: 'climate.a' }, 'climate.b', true)).toEqual({ entities: ['climate.a', 'climate.b'] }));
  it('keeps per-zone settings of other zones', () =>
    expect(toggleZone({ entities: [{ entity: 'climate.a', name: 'A' }, 'climate.b'] }, 'climate.b', false))
      .toEqual({ entities: [{ entity: 'climate.a', name: 'A' }] }));
  it('does not duplicate or reset a zone that is already on', () => {
    const cfg = { entities: [{ entity: 'climate.a', name: 'A' }] };
    expect(toggleZone(cfg, 'climate.a', true)).toEqual(cfg);
  });
});
