import { sfx } from '../../core/audio';
import { lookOf } from '../../core/profiles';
import { seatLabels } from '../../engine/zones';
import { go } from '../nav';
import { playTieBreak } from '../play';
import { podiumScreen } from './podium';
import { seatProfiles, session } from '../state';
import { characterEl, h, screen } from '../ui';

/** Shown when players are still tied for 1st after every tie-break rule: a sudden-death Showdown decides. */
export function tieBreakScreen(): HTMLElement {
  const t = session.tournament;
  const seats = t?.tiedForFirst() ?? [];
  if (!t || seats.length < 2) return podiumScreen();
  sfx('beep');
  const profiles = seatProfiles();
  const where = seatLabels(seats.length);
  const again = t.tieBreaksPlayed > 0;

  return screen(
    again ? '⚡ Still a tie!' : '⚡ It’s a tie!',
    h(
      'p',
      { class: 'hint' },
      t.teams ? 'Teams tied! Best combined Showdown placement wins.' : again
        ? 'Nobody won that Showdown. One more time!'
        : `Same points, same wins. A sudden-death 🤠 Showdown decides the winner!`,
    ),
    h(
      'div',
      { class: 'tiebreak-players' },
      ...seats.map((seat, i) => {
        const look = lookOf(profiles[seat]);
        return h(
          'div',
          { class: 'tiebreak-player', style: `--color:${look.colorCss}` },
          characterEl(look, 96),
          h('b', {}, t.teams && (seat < 2 ? "A · " : "B · "), look.name),
          h('small', {}, `sit: ${where[i]}`),
        );
      }),
    ),
    h(
      'div',
      { class: 'footer' },
      h('button', { class: 'btn', onclick: () => go('podium') }, '🤝 Share the win'),
      h('button', { class: 'btn primary big', onclick: () => void playTieBreak() }, '🤠 Showdown! ▶'),
    ),
  );
}
