import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
  COIN,
  ENDING_MOODS,
  getCoinCount,
  getLandingPlaces,
  getMood,
  JAR,
  LIVE_MOODS,
  MAX_COINS,
  POSES,
} from '../src/penny.js';

const live = (cost) => getMood({ cost, status: 'live' });
const ended = (rating, cost = 100) => getMood({ cost, status: 'completed', rating });

describe('getCoinCount', () => {
  test('gives one coin for each full 25 rupees', () => {
    assert.equal(getCoinCount(0), 0);
    assert.equal(getCoinCount(24.99), 0);
    assert.equal(getCoinCount(25), 1);
    assert.equal(getCoinCount(49.99), 1);
    assert.equal(getCoinCount(50), 2);
  });

  test('stops at 60 coins', () => {
    assert.equal(getCoinCount(1499.99), 59);
    assert.equal(getCoinCount(1500), 60);
    assert.equal(getCoinCount(1_000_000), 60);
  });

  test('gives 0 for a missing or negative cost', () => {
    assert.equal(getCoinCount(undefined), 0);
    assert.equal(getCoinCount(null), 0);
    assert.equal(getCoinCount(NaN), 0);
    assert.equal(getCoinCount(-100), 0);
  });
});

describe('getMood', () => {
  test('follows the cost while the meeting is live', () => {
    assert.equal(live(0), 'calm');
    assert.equal(live(499.99), 'calm');
    assert.equal(live(500), 'worried');
    assert.equal(live(1499.99), 'worried');
    assert.equal(live(1500), 'panicking');
  });

  test('follows the rating once the meeting has ended, whatever it cost', () => {
    assert.equal(ended('high', 5000), 'celebrating');
    assert.equal(ended('medium', 5000), 'nodding');
    assert.equal(ended('low', 5000), 'asleep');
  });

  test('ignores a rating while the meeting is live', () => {
    assert.equal(getMood({ cost: 600, status: 'live', rating: 'high' }), 'worried');
  });

  test('falls back to the cost for an unknown rating', () => {
    assert.equal(ended(undefined, 600), 'worried');
    assert.equal(ended('constructor', 600), 'worried');
  });
});

describe('getLandingPlaces', () => {
  const places = getLandingPlaces();

  test('has a place for every coin, the same each time', () => {
    assert.equal(places.length, MAX_COINS);
    assert.deepEqual(getLandingPlaces(), places);
  });

  test('fills the jar from the bottom', () => {
    places.slice(1).forEach((place, index) => {
      assert.ok(place.y >= places[index].y);
    });
  });

  test('keeps every coin inside the glass, above the floor and below the rim', () => {
    for (const { x, y, z } of places) {
      assert.ok(Math.hypot(x, z) + COIN.radius < JAR.radius);
      assert.ok(y - COIN.thickness / 2 >= 0);
      assert.ok(y + COIN.thickness / 2 < JAR.height);
    }
  });

  test('never overlaps two coins', () => {
    places.forEach((a, index) => {
      for (const b of places.slice(index + 1)) {
        const isBeside = Math.hypot(a.x - b.x, a.z - b.z) >= 2 * COIN.radius;
        const isAbove = Math.abs(a.y - b.y) >= COIN.thickness;
        assert.ok(isBeside || isAbove);
      }
    });
  });
});

test('every mood has its own complete pose', () => {
  const moods = [...LIVE_MOODS, ...ENDING_MOODS];
  assert.deepEqual(Object.keys(POSES).sort(), [...moods].sort());

  const poses = moods.map((mood) => JSON.stringify(POSES[mood]));
  assert.equal(new Set(poses).size, moods.length);

  for (const mood of moods) {
    assert.deepEqual(Object.keys(POSES[mood]), ['eyes', 'mouth', 'browLift', 'browTilt', 'arms', 'gaze']);
  }
});
