import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { campaignPrice, percentageForPrice } from './campaignCardPrice';

test('an arbitrary campaign price round trips through the shared discount without changing base price', () => {
  const base = 9876543;
  assert.equal(campaignPrice(base, percentageForPrice(base, 4567890)), 4567890);
  assert.equal(base, 9876543);
});
test('a free campaign is a 100 percent discount', () => {
  assert.equal(percentageForPrice(8000000, 0), 100);
  assert.equal(campaignPrice(8000000, 100), 0);
});
test('invalid campaign prices cannot be saved', () => {
  for (const value of [-1, NaN, Infinity, 8000000, 9000000]) {
    assert.throws(() => percentageForPrice(8000000, value));
  }
});