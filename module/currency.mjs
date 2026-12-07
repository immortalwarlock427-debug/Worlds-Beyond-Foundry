// Currency values are whole coin counts; sheet controls normalize typed decimals.
export const GOLD_PER_PLATINUM = 1000;

export const SILVER_PER_GOLD = 10;
export const COPPER_PER_SILVER = 10;

export function currencyTotal({ gc = 0, pc = 0, sc = 0, cc = 0 } = {}) {
  const gold = gc + pc * GOLD_PER_PLATINUM;
  const copperPerGold = SILVER_PER_GOLD * COPPER_PER_SILVER;
  const copper = sc * COPPER_PER_SILVER + cc;
  return gold + Math.floor(copper / copperPerGold) + (copper % copperPerGold) / copperPerGold;
}
