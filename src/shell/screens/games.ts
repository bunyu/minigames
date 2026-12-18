import { save, store } from '../../core/profiles';
import { MAX_GAMES, MIN_GAMES, Tournament } from '../../core/tournament';
import { gameMeta, GAMES, gamesFor } from '../../games/registry';
import { go } from '../nav';
import { playCurrentRound } from '../play';
import './picker.css';
import { thumbnail } from './thumbnail';
import { seatPlayers, session } from '../state';
import { h, screen } from '../ui';

function randomPick(players: number, n: number): string[] {
  const pool = gamesFor(players).map((g) => g.meta.id);
  const out: string[] = [];
  let bag: string[] = [];
  while (out.length < n && pool.length > 0) {
    if (bag.length === 0) bag = [...pool].sort(() => Math.random() - 0.5);
    const next = bag.pop()!;
    if (out[out.length - 1] === next && pool.length > 1) {
      bag.unshift(next); // avoid the same game twice in a row
      continue;
    }
    out.push(next);
  }
  return out;
}

export function gamesScreen(): HTMLElement {
  const players = session.seats.length;
  if (players !== 4) session.teams = false;
  const names = seatPlayers().map(p => p.name);
  const list = session.playlist;
  const rerender = () => {
    const app = document.getElementById('app')!;
    const top = app.scrollTop;
    go('games');
    app.scrollTop = top;
  };
  const playable = new Set(gamesFor(players).map((g) => g.meta.id));
  // Drop games that don't fit the current player count.
  session.playlist = list.filter((id) => playable.has(id));

  const cards = GAMES.map(({ meta }) =>
    h(
      'button',
      {
        class: 'card game-card',
        disabled: !playable.has(meta.id) || session.playlist.length >= MAX_GAMES,
        onclick: () => {
          session.playlist.push(meta.id);
          rerender();
        },
      },
      thumbnail(meta.id, meta.icon),
      h('b', {}, meta.title),
      h('small', {}, `${meta.controls} · ~${meta.approxSeconds}s`),
      h('div', { class: 'count' }, String(session.playlist.filter((id) => id === meta.id).length || '')),
    ),
  );

  const n = session.playlist.length;
  const seconds = session.playlist.reduce((sum, id) => sum + gameMeta(id).approxSeconds, 0);
  const duration = seconds < 60 ? `${seconds}s` : `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, '0')}s`;
  function move(from: number, to: number) {
    if (to < 0 || to >= n || from === to) return;
    const [game] = session.playlist.splice(from, 1);
    session.playlist.splice(to, 0, game);
    rerender();
    document.querySelectorAll<HTMLButtonElement>('.grip')[to]?.focus({ preventScroll: true });
  }

  const chips = session.playlist.map((id, i) => {
    const title = gameMeta(id).title;
    const grip = h('button', { class: 'grip', title: 'Drag or use arrow keys to reorder ' + title },
      '⠿ ' + (i + 1) + '. ' + title,
      store.settings.doubleLast && i === n - 1 && h('strong', {}, '×2'));
    grip.onkeydown = e => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        move(i, i + (e.key === 'ArrowLeft' ? -1 : 1));
      }
    };
    grip.onpointerdown = e => {
      if (!e.isPrimary || e.button !== 0 || n < 2) return;
      grip.setPointerCapture(e.pointerId);
      const source = grip.parentElement!;
      let target: HTMLElement | null = null;
      const update = (event: PointerEvent) => {
        target?.classList.remove('drop');
        target = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('.chip') ?? null;
        if (target !== source) target?.classList.add('drop');
        grip.style.translate = (event.clientX - e.clientX) + 'px ' + (event.clientY - e.clientY) + 'px';
      };
      source.classList.add('moving');
      grip.onpointermove = update;
      grip.onlostpointercapture = () => {
        source.classList.remove('moving');
        target?.classList.remove('drop');
        grip.style.translate = '';
        grip.onpointermove = grip.onpointerup = null;
      };
      grip.onpointerup = event => {
        update(event);
        if (target) move(i, Number(target.dataset.index));
      };
    };
    return h('div', { class: 'chip', 'data-index': i }, grip,
      h('button', { title: 'Remove ' + title, onclick: () => {
        session.playlist.splice(i, 1);
        rerender();
      } }, '✕'));
  });

  const canStart = n >= MIN_GAMES && n <= MAX_GAMES;
  const start = () => {
    session.tournament = new Tournament(players, [...session.playlist], store.settings.doubleLast, session.teams);
    session.awarded = null;
    void playCurrentRound();
  };

  return screen(
    'Pick the games',
    h('p', { class: 'hint' }, `Tap games to add them (${MIN_GAMES}–${MAX_GAMES}). You can add a game more than once.`),
    h('div', { class: 'row presets' },
      ...[3, 5, 10].map((size, index) => h('button', { class: 'btn', onclick: () => {
        session.playlist = randomPick(players, size);
        rerender();
        document.querySelector('.playlist')?.scrollIntoView({ block: 'center' });
      } }, ['Quick', 'Standard', 'Extended'][index] + ' · ' + size)),
      players === 4 && h('label', { class: 'check' },
        h('input', { type: 'checkbox', checked: session.teams, onchange: () => {
          session.teams = !session.teams;
          rerender();
        } }), ' 2 vs 2')),
    session.teams && h('b', { class: 'hint' },
      'Combined points · A: ' + names.slice(0, 2).join(' & ') + ' vs B: ' + names.slice(2).join(' & ')),
    h('div', { class: 'game-grid' }, ...cards),
    n > 0 && h('div', { class: 'hint' },
      `${n}/${MAX_GAMES} games · ~${duration} of play`,
      n < MIN_GAMES ? ` · Pick ${MIN_GAMES - n} more` : n === MAX_GAMES ? ' · Remove a game to add another' : '',
    ),
    n > 1 && h('small', { class: 'hint' }, 'Drag a title onto another to reorder · Tap ✕ to remove'),
    h(
      'div',
      { class: 'playlist' },
      ...(chips.length ? chips : [h('span', { class: 'hint' }, 'No games yet')]),
    ),
    h(
      'div',
      { class: 'row' },
      h('button', { class: 'btn', onclick: () => ((session.playlist = []), rerender()) }, 'Clear'),
      h(
        'label',
        { class: 'check' },
        h('input', {
          type: 'checkbox',
          checked: store.settings.doubleLast,
          onchange: (e: Event) => {
            store.settings.doubleLast = (e.target as HTMLInputElement).checked;
            save();
            rerender();
          },
        }),
        ' Last game = double points',
      ),
    ),
    h(
      'div',
      { class: 'footer' },
      h('button', { class: 'btn', onclick: () => go('players') }, '← Players'),
      h('button', { class: 'btn primary big', disabled: !canStart, onclick: start }, `Start ${n} game${n === 1 ? '' : 's'} ▶`),
    ),
  );
}
