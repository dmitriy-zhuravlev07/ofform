/** Discount by the number of pieces of one design */
export const TIERS = [
  { from: 1, off: 0 },
  { from: 10, off: 10 },
  { from: 25, off: 15 },
  { from: 50, off: 20 },
];

export const tierOf = (qty: number) => [...TIERS].reverse().find((t) => qty >= t.from) ?? TIERS[0];
