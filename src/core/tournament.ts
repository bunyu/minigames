import { finalStandings, roundPoints, type Placements, type Standing } from './scoring';

export const MIN_GAMES = 3;
export const MAX_GAMES = 10;
/** Sudden-death Showdowns played at most when the winner is still tied; after that the win is shared. */
export const MAX_TIE_BREAKS = 3;

export interface RoundRecord {
  gameId: string;
  placements: Placements;
  points: number[];
  doubled: boolean;
}

export class Tournament {
  readonly rounds: RoundRecord[] = [];
  /** Sudden-death score per seat, raised by each tie-break played. */
  readonly tieBreakScores: number[];
  tieBreaksPlayed = 0;

  constructor(
    readonly playerCount: number,
    readonly games: readonly string[],
    readonly doubleLast = false,
    readonly teams = false,
  ) {
    if (teams && playerCount !== 4) throw new Error("Teams need four players");
    if (playerCount < 2 || playerCount > 4) throw new Error('Need 2 to 4 players');
    if (games.length < MIN_GAMES || games.length > MAX_GAMES)
      throw new Error(`Pick ${MIN_GAMES} to ${MAX_GAMES} games`);
    this.tieBreakScores = new Array<number>(playerCount).fill(0);
  }

  get roundIndex(): number {
    return this.rounds.length;
  }

  get currentGameId(): string | undefined {
    return this.games[this.rounds.length];
  }

  get isFinished(): boolean {
    return this.rounds.length >= this.games.length;
  }

  get isLastRound(): boolean {
    return this.rounds.length === this.games.length - 1;
  }

  record(placements: Placements): RoundRecord {
    const gameId = this.currentGameId;
    if (!gameId) throw new Error('Tournament already finished');
    if (placements.length !== this.playerCount) throw new Error('Wrong number of placements');
    const doubled = this.doubleLast && this.isLastRound;
    const round = { gameId, placements: [...placements], points: roundPoints(placements, doubled), doubled };
    this.rounds.push(round);
    return round;
  }

  totals(): number[] {
    const t = new Array<number>(this.playerCount).fill(0);
    for (const r of this.rounds) r.points.forEach((p, i) => (t[i] += p));
    return t;
  }

  teamTotals(): number[] {
    const [a,b,c,d] = this.totals();
    return this.teams ? [a + b, c + d] : [];
  }

  standings(): Standing[] {
    const rows = finalStandings(this.totals(), this.rounds.map((r) => r.placements), this.tieBreakScores);
    if (!this.teams) return rows;
    // Keep individual totals for stars, but share rank and victory bonuses.
    const scores = this.teamTotals();
    const sudden = this.tieBreakScores;
    const bonus = [sudden[0] + sudden[1], sudden[2] + sudden[3]];
    const lead = scores[0] - scores[1] || bonus[0] - bonus[1];
    for (const row of rows) row.rank = (row.seat < 2 ? lead : -lead) < 0 ? 2 : 1;
    return rows.sort((a,b) => a.rank - b.rank || a.seat - b.seat);
  }

  /** Seats still sharing 1st place once all games are played (empty = clear winner or no tie-breaks left). */
  tiedForFirst(): number[] {
    if (!this.isFinished || this.tieBreaksPlayed >= MAX_TIE_BREAKS) return [];
    const top = this.standings().filter((s) => s.rank === 1);
    return top.length > (this.teams ? 2 : 1) ? top.map((s) => s.seat).sort((a, b) => a - b) : [];
  }

  /**
   * Record a sudden-death game between `seats` (the tied players); `placements[i]` belongs to `seats[i]`.
   * Every participant gains (group size + 1 - place), so later tie-breaks between the still-tied
   * leaders can only reorder them, never someone who already lost a tie-break.
   */
  recordTieBreak(seats: number[], placements: Placements): void {
    if (seats.length !== placements.length || seats.length < 2) throw new Error('Bad tie-break');
    seats.forEach((seat, i) => (this.tieBreakScores[seat] += seats.length + 1 - placements[i]));
    this.tieBreaksPlayed++;
  }
}
