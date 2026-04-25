// Translate between wire enum values (Prisma identifiers — no spaces) and display values.
// Only the keys that actually need remapping.

const wireToDisplayMap: Record<string, string> = {
  InProgress: 'In Progress',
  OnHold: 'On Hold',
  CoffeeTime: 'Coffee Time',
};

const displayToWireMap: Record<string, string> = Object.fromEntries(
  Object.entries(wireToDisplayMap).map(([w, d]) => [d, w]),
);

const remap = (map: Record<string, string>) => {
  const walk = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === 'object') {
      const out: Record<string, unknown> = {};
      for (const [k, val] of Object.entries(v as Record<string, unknown>)) out[k] = walk(val);
      return out;
    }
    if (typeof v === 'string' && v in map) return map[v];
    return v;
  };
  return walk;
};

export const toDisplay = remap(wireToDisplayMap);
export const toWire = remap(displayToWireMap);
