import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateBirthdayDate,
  getNextIndex,
  getPrevIndex,
  getDaysInMonth,
  sanitizeWishText,
  computeBurstAngles,
} from './birthdayLogic';

test('validateBirthdayDate accepts exact matching month and day', () => {
  assert.deepEqual(validateBirthdayDate(5, 14, 5, 14), { valid: true });
  assert.deepEqual(validateBirthdayDate('5', '14', 5, 14), { valid: true });
});

test('validateBirthdayDate rejects missing, invalid calendar, or wrong dates', () => {
  assert.equal(validateBirthdayDate('', '', 5, 14).valid, false);
  assert.equal(validateBirthdayDate(2, 31, 5, 14).valid, false);
  assert.equal(validateBirthdayDate(5, 15, 5, 14).valid, false);
  assert.equal(validateBirthdayDate(13, 1, 5, 14).valid, false);
});

test('getNextIndex and getPrevIndex wrap safely', () => {
  assert.equal(getNextIndex(0, 6), 1);
  assert.equal(getNextIndex(5, 6), 0);
  assert.equal(getPrevIndex(0, 6), 5);
  assert.equal(getPrevIndex(3, 6), 2);
  assert.equal(getNextIndex(0, 0), 0);
});

test('getDaysInMonth returns expected maximum days', () => {
  assert.equal(getDaysInMonth(2), 29);
  assert.equal(getDaysInMonth(4), 30);
  assert.equal(getDaysInMonth(5), 31);
  assert.equal(getDaysInMonth(99), 31);
});

test('sanitizeWishText trims excess whitespace and bounds length', () => {
  assert.equal(sanitizeWishText('  happiness   and   stars  '), 'happiness and stars');
  const long = sanitizeWishText('a'.repeat(40), 12);
  assert.equal(long.length, 12);
  assert.equal(long.endsWith('…'), true);
});

test('computeBurstAngles generates evenly spaced radian angles', () => {
  const angles = computeBurstAngles(4, 0);
  assert.equal(angles.length, 4);
  assert.equal(angles[0], 0);
  assert.ok(Math.abs(angles[1] - Math.PI / 2) < 1e-9);
});
