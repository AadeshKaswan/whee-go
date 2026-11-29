/**
 * True 2:1 Isometric projection helper.
 * Axes: +u goes South-East (+x, +0.5y), +v goes South-West (-x, +0.5y), +z goes straight Up (-y).
 */
export function makeIso(ox: number, oy: number, scale = 1) {
  return (u: number, v: number, z = 0): [number, number] => [
    ox + (u - v) * scale,
    oy + (u + v) * 0.5 * scale - z * scale,
  ];
}

export function pts(coords: [number, number][]): string {
  return coords.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}
