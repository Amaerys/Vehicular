// The warning lights as they stand on a dashboard: the standard road-vehicle symbols, drawn here as lines (own drawings, 48 × 48,
// currentColor). Real symbols, so that what he sees in the car is what he finds in the app.
const S = {
  brake: '<circle cx="24" cy="24" r="12"/><path d="M24 17v8.5M24 30.6v.1"/><path d="M9.5 12.5a18 18 0 0 0 0 23M38.5 12.5a18 18 0 0 1 0 23"/>',
  park: '<circle cx="24" cy="24" r="12"/><path d="M21 31V17h4.4a4.2 4.2 0 0 1 0 8.4H21"/><path d="M9.5 12.5a18 18 0 0 0 0 23M38.5 12.5a18 18 0 0 1 0 23"/>',
  oil: '<path d="M4 20l7 2.6V32h20.5l9-12.4 3.2 1.6"/><path d="M11 22.6h7V18h-3.4M18 22.6h9.4l7.6-3.4 5.5.4M14.6 18H22"/><path d="M43.5 27.5c1.3 2 2 3.1 2 4.2a2 2 0 0 1-4 0c0-1.100.7-2.200 2-4.200z" fill="currentColor"/>',
  temp: '<path d="M24 6v20"/><circle cx="24" cy="30" r="4" fill="currentColor"/><path d="M24 9h6M24 15h6M24 21h6"/><path d="M5 31c2.200-1.800 4.400-1.800 6.600 0s4 1.700 5.400.6M31 31.600c1.400 1.100 3.200 1.200 5.400-.6s4.400-1.800 6.600 0M5 40c2.200-1.800 4.400-1.800 6.600 0s4.400 1.800 6.600 0 4.400-1.800 6.600 0 4.400 1.800 6.600 0 4.400-1.800 6.600 0 3.400 1.700 5 .8"/>',
  charge: '<path d="M6 16h36v20H6zM11 16v-4h7v4M30 16v-4h7v4M12 26h7M29 26h8M33 22v8"/>',
  airbag: '<circle cx="20" cy="9.500" r="3.800"/><path d="M14 17l4 14h11l4 10M16 17c2-1.500 5-1.200 6 1l2 7h7"/><circle cx="34" cy="17" r="7"/>',
  belt: '<circle cx="24" cy="9" r="4.200"/><path d="M14 42V24c0-5 4-8 10-8s10 3 10 8v18M15 21l19 17M18 42l3-9M30 42l-1-6"/>',
  door: '<path d="M18 6h12l3 9v20l-3 7H18l-3-7V15zM16 17h16M17 33h14"/><path d="M15 20L5 27M33 20l10 7M15 24l-8 6M33 24l8 6"/>',
  eps: '<circle cx="19" cy="25" r="14"/><circle cx="19" cy="25" r="4"/><path d="M5.500 23h10M22.500 23h10M19 29v10"/><path d="M40 12v14M40 33v.1" stroke-width="4"/>',
  master: '<path d="M24 7L43 40H5z"/><path d="M24 19v10M24 34.500v.1"/>',
  engine: '<path d="M13 17h6v-4h-4M19 13h8M23 13v4M19 17h10l4 4h4v-3h5v15h-5v-3h-3l-4 5H18l-4-4h-4v-9h3zM10 22H6M6 18v12"/>',
  abs: '<circle cx="24" cy="24" r="12.500"/><path d="M9 12a19 19 0 0 0 0 24M39 12a19 19 0 0 1 0 24"/><path d="M16.500 27.500l2.600-7 2.600 7M17.500 25.500h3.200M23.600 20.500v7h2a1.900 1.900 0 0 0 0-3.800h-2 1.700a1.600 1.600 0 0 0 0-3.200zM33 21.500c-2.800-2-5 1.300-2.600 2.300s1.600 4.300-1.600 2.900" stroke-width="1.700"/>',
  tpms: '<path d="M13 9C8 16 7 22 9 28c1 3 3 5 5 7h20c2-2 4-4 5-7 2-6 1-12-4-19"/><path d="M12 39h24M15 35v4M20 35v4M24 35v4M28 35v4M33 35v4"/><path d="M24 13v11M24 29.500v.1" stroke-width="3.400"/>',
  slip: '<path d="M11 24l3-9q1-3 4-3h12q3 0 4 3l3 9M9 24h30v9H9zM12 33v3M36 33v3M14 28.500h3M31 28.500h3"/><path d="M14 38c-4 2 4 3 0 6M32 38c-4 2 4 3 0 6"/>',
  slipoff: '<path d="M14 18l2-6q1-3 3.500-3h9q2.500 0 3.500 3l2 6M11 18h26v8H11zM15 22h2M31 22h2"/><path d="M17 28c-3 2 3 3 0 5M31 28c-3 2 3 3 0 5"/><path d="M14 38.500a2.800 3.500 0 1 0 5.600 0a2.800 3.500 0 1 0-5.600 0M23 42v-7h4M23 38.500h3.400M30 42v-7h4M30 38.500h3.400" stroke-width="2"/>',
  fuel: '<path d="M10 41V10q0-2 2-2h14q2 0 2 2v31M7 41h24M14 13h10v8H14z"/><path d="M28 24h3q3 0 3 3v7q0 3 2.600 3t2.600-3V18l-6-6"/>',
  washer: '<path d="M8 20Q24 10 40 20L36 32H12zM24 26V13M24 13q-6-7-10-2M24 13q6-7 10-2"/>',
  cold: '<path d="M24 6v20"/><circle cx="24" cy="30" r="4" fill="currentColor"/><path d="M24 9h6M24 15h6M24 21h6M5 40c2.200-1.800 4.400-1.800 6.600 0s4.400 1.800 6.600 0 4.400-1.800 6.600 0 4.400 1.800 6.600 0 4.400-1.800 6.600 0"/>',
  high: '<path d="M26 11h4c8 0 13 6 13 13s-5 13-13 13h-4c3-8 3-18 0-26zM5 14h15M5 20.600h16M5 27.400h16M5 34h15"/>',
  low: '<path d="M26 11h4c8 0 13 6 13 13s-5 13-13 13h-4c3-8 3-18 0-26zM20 14L6 18M21 21L6 25M21 28L6 32M20 34.500L6 38.500"/>',
  turn: '<path d="M20 12L5 24l15 12v-7h7V19h-7z" fill="currentColor"/><path d="M34 13l10 11-10 11" />',
  cruise: '<path d="M8 32a17 17 0 1 1 32 0M24 30l9-10"/><circle cx="24" cy="30" r="2.600" fill="currentColor"/><path d="M5 20l6 4-6 4z" fill="currentColor"/>',
  key: '<circle cx="13" cy="24" r="7"/><path d="M20 24h23v7M35 24v5"/>',
};
export const symbol = (id, size = 34) => `<svg class="sym" viewBox="0 0 48 48" width="${size}" height="${size}" aria-hidden="true">${(S[id] || S.master).replace(/(\d\.\d)00\b/g, '$1')}</svg>`;
export const SYMBOL_IDS = Object.keys(S);
