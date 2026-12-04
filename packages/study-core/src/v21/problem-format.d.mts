export const TARGET_SECONDS: number;
export function shuffle<T>(values: readonly T[], rng?: () => number): T[];
export function seeded(seed: number): () => number;
export function number(value: number): string;
