/**
 * zones.ts
 *
 * Normalises the card config into the list of climate zones it manages.
 */

export interface ZoneConfig {
  /** climate.* entity id */
  entity: string;
  /** Optional tab label (defaults to the entity's friendly name) */
  name?: string;
  /** Per-zone overrides of the card-level limits */
  min_temp?: number;
  max_temp?: number;
  step?: number;
}

export interface ZonesSource {
  entity?: string;
  entities?: Array<string | ZoneConfig>;
}

/**
 * Resolve the configured zones. `entities` wins when it has at least one entry;
 * otherwise the single `entity` is used. Duplicates and blanks are dropped.
 */
export function resolveZones(config: ZonesSource): ZoneConfig[] {
  const listed = config.entities?.length ? config.entities : config.entity ? [config.entity] : [];
  const seen = new Set<string>();
  const zones: ZoneConfig[] = [];
  for (const item of listed) {
    const zone = typeof item === 'string' ? { entity: item } : item;
    if (!zone?.entity || seen.has(zone.entity)) continue;
    seen.add(zone.entity);
    zones.push(zone);
  }
  return zones;
}

/** Tab label: configured name, then friendly name, then a tidied entity id. */
export function zoneLabel(zone: ZoneConfig, friendlyName?: string): string {
  return zone.name || friendlyName || zone.entity.replace(/^climate\./, '').replace(/_/g, ' ');
}

/** Return the config with a zone added or removed, keeping existing per-zone settings. */
export function toggleZone<T extends ZonesSource>(config: T, entityId: string, on: boolean): T {
  const current: Array<string | ZoneConfig> = config.entities?.length
    ? config.entities
    : config.entity ? [config.entity] : [];
  const idOf = (z: string | ZoneConfig) => (typeof z === 'string' ? z : z.entity);
  const rest = current.filter((z) => idOf(z) !== entityId);
  const entities = !on ? rest : rest.length === current.length ? [...current, entityId] : current;
  const next = { ...config, entities };
  delete next.entity;
  return next;
}
