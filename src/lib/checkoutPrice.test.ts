import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { checkoutPrice } from './checkoutPrice';

const base = 2913800;
test('without offers the regular price is payable', () => assert.equal(checkoutPrice({ base }), base));
test('the campaign price beats pre-launch and sale', () => {
  assert.equal(checkoutPrice({ base, campaignPercent: 50, prelaunchPrice: 2000000, salePrice: 1000000 }), 1456900);
});
test('pre-launch beats sale', () => assert.equal(checkoutPrice({ base, prelaunchPrice: 2000000, salePrice: 1900000 }), 2000000));
test('a coupon never raises a campaign price', () => {
  assert.equal(checkoutPrice({ base, campaignPercent: 50, couponPrice: base * 0.9 }), 1456900);
});
test('a coupon that is cheaper than the offer is honoured', () => {
  assert.equal(checkoutPrice({ base, campaignPercent: 50, couponPrice: 1000000 }), 1000000);
});
test('a full coupon is free, and a zero price is not treated as missing', () => {
  assert.equal(checkoutPrice({ base, couponPrice: 0 }), 0);
  assert.equal(checkoutPrice({ base, salePrice: 0 }), 0);
});
