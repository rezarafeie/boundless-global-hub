import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { consultationInstant, tehranDate } from './consultationTime';
test('Tehran appointment time is independent of device timezone', () => {
  assert.equal(consultationInstant('2026-12-23', '10:20:00').toISOString(), '2026-12-23T06:50:00.000Z');
});
test('today uses Tehran midnight, not UTC midnight', () => {
  assert.equal(tehranDate(new Date('2026-12-22T22:21:00Z')), '2026-12-23');
});