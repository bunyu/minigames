import { describe, expect, it } from 'vitest';
import { Tournament } from '../src/core/tournament';

describe('Tournament', () => {
  it('requires 3 to 10 games and 2 to 4 players', () => {
    expect(() => new Tournament(2, ['a', 'b'])).toThrow();
    expect(() => new Tournament(2, new Array(11).fill('a'))).toThrow();
    expect(() => new Tournament(5, ['a', 'b', 'c'])).toThrow();
    expect(() => new Tournament(1, ['a', 'b', 'c'])).toThrow();
  });

  it('plays rounds in order and totals points', () => {
    const t = new Tournament(3, ['a', 'b', 'c']);
    expect(t.currentGameId).toBe('a');
    t.record([1, 2, 3]);
    t.record([3, 1, 2]);
    expect(t.isLastRound).toBe(true);
    t.record([1, 3, 2]);
    expect(t.isFinished).toBe(true);
    expect(t.currentGameId).toBeUndefined();
    expect(t.totals()).toEqual([9, 7, 5]);
    expect(t.standings()[0].seat).toBe(0);
    expect(() => t.record([1, 2, 3])).toThrow();
  });

  it('doubles the last round when enabled', () => {
    const t = new Tournament(2, ['a', 'a', 'a'], true);
    t.record([1, 2]);
    t.record([1, 2]);
    const last = t.record([2, 1]);
    expect(last.doubled).toBe(true);
    // seat 0: 3 + 3 + 1*2 = 8, seat 1: 1 + 1 + 3*2 = 8
    expect(t.totals()).toEqual([8, 8]);
  });

  it('rejects wrong placement length', () => {
    const t = new Tournament(2, ['a', 'b', 'c']);
    expect(() => t.record([1, 2, 3])).toThrow();
  });
});

describe('sudden-death tie-break', () => {
  const tiedTournament = () => {
    const t = new Tournament(3, ['a', 'b', 'c']);
    // seats 0 and 1: 1st, 2nd, 2nd each way -> same points, wins and 2nd places
    t.record([1, 2, 3]);
    t.record([2, 1, 3]);
    t.record([1, 1, 3]);
    return t;
  };

  it('reports players tied for 1st only after the last game', () => {
    const t = new Tournament(2, ['a', 'b', 'c']);
    t.record([1, 2]);
    t.record([2, 1]);
    expect(t.tiedForFirst()).toEqual([]); // not finished yet
    expect(tiedTournament().tiedForFirst()).toEqual([0, 1]);
  });

  it('decides the winner from the Showdown result', () => {
    const t = tiedTournament();
    t.recordTieBreak([0, 1], [2, 1]);
    const s = t.standings();
    expect(s.map((r) => [r.seat, r.rank])).toEqual([
      [1, 1],
      [0, 2],
      [2, 3],
    ]);
    expect(t.tiedForFirst()).toEqual([]);
  });

  it('replays while the Showdown itself is tied, then gives up and shares', () => {
    const t = tiedTournament();
    t.recordTieBreak([0, 1], [1, 1]);
    expect(t.tiedForFirst()).toEqual([0, 1]);
    t.recordTieBreak([0, 1], [1, 1]);
    t.recordTieBreak([0, 1], [1, 1]);
    expect(t.tiedForFirst()).toEqual([]);
    expect(t.standings().filter((r) => r.rank === 1)).toHaveLength(2);
  });

  it('a later tie-break among the leaders never overtakes someone already beaten', () => {
    const t = new Tournament(3, ['a', 'b', 'c']);
    for (let i = 0; i < 3; i++) t.record([1, 1, 1]);
    expect(t.tiedForFirst()).toEqual([0, 1, 2]);
    t.recordTieBreak([0, 1, 2], [1, 1, 3]); // seat 2 loses
    expect(t.tiedForFirst()).toEqual([0, 1]);
    t.recordTieBreak([0, 1], [2, 1]);
    expect(t.standings().map((r) => [r.seat, r.rank])).toEqual([
      [1, 1],
      [0, 2],
      [2, 3],
    ]);
  });
});
