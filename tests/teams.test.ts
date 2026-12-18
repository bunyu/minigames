import { expect, test } from 'vitest';
import { Tournament } from '../src/core/tournament';

const games = ['a', 'b', 'c'];
test('teams require four seats', () => {
  expect(() => new Tournament(3, games, false, true)).toThrow();
});
test('both teammates win, with individual earnings and a doubled finale', () => {
  const t = new Tournament(4, games, true, true);
  games.forEach(() => t.record([3,4,1,2]));
  expect(t.teamTotals()).toEqual([12,32]);
  expect(t.standings().map(s => [s.seat,s.rank,s.total])).toEqual([[2,1,20],[3,1,12],[0,2,8],[1,2,4]]);
  expect(t.tiedForFirst()).toEqual([]);
});
test('tied teams play Showdown together until one pair wins', () => {
  const t = new Tournament(4, games, false, true);
  games.forEach(() => t.record([1,1,1,1]));
  expect(t.tiedForFirst()).toEqual([0,1,2,3]);
  t.recordTieBreak(t.tiedForFirst(), [1,4,2,3]);
  t.recordTieBreak(t.tiedForFirst(), [1,2,3,4]);
  expect(t.tiedForFirst()).toEqual([]);
  expect(t.standings().map(s => s.rank)).toEqual([1,1,2,2]);
});
