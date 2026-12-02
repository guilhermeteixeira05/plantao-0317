// Gerador pseudoaleatório determinístico (seed) — base do desafio diário.
// xmur3 transforma texto em semente de 32 bits; mulberry32 gera a sequência.

export function hashString(input: string): number {
  let h = 1779033703 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    h = Math.imul(h ^ input.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^= h >>> 16) >>> 0;
}

export interface Rng {
  /** Número em [0, 1). */
  next(): number;
  /** Inteiro em [min, max] (inclusivo). */
  int(min: number, max: number): number;
  /** Real em [min, max). */
  range(min: number, max: number): number;
  pick<T>(items: readonly T[]): T;
  weighted<T>(items: readonly T[], weight: (item: T) => number): T | null;
  shuffle<T>(items: readonly T[]): T[];
  chance(p: number): boolean;
  /** Cria um fluxo independente (não altera a sequência deste). */
  fork(label: string): Rng;
  readonly seedText: string;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createRng(seedText: string): Rng {
  const gen = mulberry32(hashString(seedText));
  const rng: Rng = {
    seedText,
    next: gen,
    int(min, max) {
      return Math.floor(gen() * (max - min + 1)) + min;
    },
    range(min, max) {
      return gen() * (max - min) + min;
    },
    pick(items) {
      if (items.length === 0) throw new Error('pick() em lista vazia');
      return items[Math.floor(gen() * items.length)];
    },
    weighted(items, weight) {
      let total = 0;
      for (const it of items) total += Math.max(0, weight(it));
      if (total <= 0) return null;
      let roll = gen() * total;
      for (const it of items) {
        roll -= Math.max(0, weight(it));
        if (roll < 0) return it;
      }
      return items[items.length - 1];
    },
    shuffle(items) {
      const out = items.slice();
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(gen() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    },
    chance(p) {
      return gen() < p;
    },
    fork(label) {
      return createRng(`${seedText}::${label}`);
    },
  };
  return rng;
}

const SEED_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** Código curto e legível (sem 0/O/1/I) para partidas livres compartilháveis. */
export function randomSeedCode(length = 6, random: () => number = Math.random): string {
  let out = '';
  for (let i = 0; i < length; i++) out += SEED_ALPHABET[Math.floor(random() * SEED_ALPHABET.length)];
  return out;
}

export function isValidSeedCode(code: string): boolean {
  return /^[A-Z2-9]{4,12}$/.test(code);
}
