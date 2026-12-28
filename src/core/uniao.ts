/** Junta duas listas sem repetir, em ordem. */
export const unir = (a: readonly number[], b: readonly number[]): number[] => [...new Set([...a, ...b])].sort((x, y) => x - y);
