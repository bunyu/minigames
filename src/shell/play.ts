import { playGame } from './gameHost';
import { go } from './nav';
import { seatPlayers, session } from './state';

let wakeLock: { release: () => Promise<void> } | null = null;

async function keepAwake(on: boolean): Promise<void> {
  try {
    const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } };
    if (on && !wakeLock && nav.wakeLock) wakeLock = await nav.wakeLock.request('screen');
    if (!on && wakeLock) {
      await wakeLock.release();
      wakeLock = null;
    }
  } catch {
    wakeLock = null;
  }
}

/** Play the tournament's current game, record the result, then show the round screen. */
export async function playCurrentRound(): Promise<void> {
  const t = session.tournament;
  const gameId = t?.currentGameId;
  if (!t || !gameId) return go('home');
  void keepAwake(true);
  const result = await playGame(gameId, seatPlayers());
  if (!result) {
    session.tournament = null;
    void keepAwake(false);
    return go('home');
  }
  t.record(result.placements);
  session.lastStats = result.stats;
  if (t.isFinished) void keepAwake(false);
  go('round');
}

/** After the last game: break a tie for 1st with Showdown, otherwise show the podium. */
export function goToResults(): void {
  const t = session.tournament;
  go(t && t.tiedForFirst().length > 1 ? 'tiebreak' : 'podium');
}

/**
 * Sudden death: only the players tied for 1st play Showdown, re-seated 0..n-1
 * (so 2 tied players use the 2-player layout). Quitting keeps the shared win.
 */
export async function playTieBreak(): Promise<void> {
  const t = session.tournament;
  const seats = t?.tiedForFirst() ?? [];
  if (!t || seats.length < 2) return go('podium');
  const all = seatPlayers();
  const players = seats.map((seat, i) => ({ ...all[seat], seat: i, handicap: 0 }));
  void keepAwake(true);
  const result = await playGame('showdown', players);
  void keepAwake(false);
  if (!result) return go('podium');
  t.recordTieBreak(seats, result.placements);
  goToResults();
}
