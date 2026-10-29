import test from 'node:test';
import assert from 'node:assert/strict';
import { sponsorMonthlyPrice } from '../src/lib/sponsorship';

test('sponsor rates start at 399 and rise by 200 without a business cap', () => {
  assert.deepEqual([0, 1, 2, 3, 10, 1000].map(sponsorMonthlyPrice), [399, 599, 799, 999, 2399, 200399]);
});

test('reject invalid advertiser counts instead of producing misleading prices', () => {
  for (const count of [-1, 0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER]) assert.throws(() => sponsorMonthlyPrice(count));
});
