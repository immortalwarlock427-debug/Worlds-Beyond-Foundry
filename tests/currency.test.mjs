import { test } from "node:test";
import assert from "node:assert/strict";
import { currencyTotal } from "../module/currency.mjs";

test("currency uses 1000 gold per platinum and keeps the entered denominations", () => {
  assert.equal(currencyTotal(), 0);
  assert.equal(currencyTotal({ gc: 999 }), 999);
  assert.equal(currencyTotal({ pc: 1 }), 1000);
  const coins = Object.freeze({ gc: 1500, pc: 2 });
  assert.equal(currencyTotal(coins), 3500);
  assert.deepEqual(coins, { gc: 1500, pc: 2 });
});

test("silver and copper count toward gold without exchanging the saved coins", () => {
  assert.equal(currencyTotal({ cc: 1 }), 0.01);
  assert.equal(currencyTotal({ sc: 1 }), 0.1);
  assert.equal(currencyTotal({ sc: 9, cc: 10 }), 1);
  const coins = Object.freeze({ pc: 1, gc: 2, sc: 13, cc: 17 });
  assert.equal(currencyTotal(coins), 1003.47);
});
