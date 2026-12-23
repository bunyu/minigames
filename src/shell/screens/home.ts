import { lookOf, store, type Look } from '../../core/profiles';
import { GAMES } from '../../games/registry';
import { go } from '../nav';
import { characterEl, h, screen } from '../ui';

function enterFullscreen(): void {
  const el = document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => void };
  try {
    if (document.fullscreenElement) return;
    if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
    else el.webkitRequestFullscreen?.();
  } catch {
    // Not supported (iPhone Safari) – fine.
  }
}

const CANDY = ['#ef476f', '#ff9f6e', '#ffd166', '#06d6a0', '#4cc9f0', '#9b5de5'];

function candyTitle(text: string): HTMLElement {
  return h(
    'h1',
    { 'aria-label': text },
    ...[...text].map((ch, i) =>
      ch === ' '
        ? ' '
        : h('span', { class: 'letter', style: `color:${CANDY[i % CANDY.length]};animation-delay:${(i % 7) * 0.12}s` }, ch),
    ),
  );
}

export function homeScreen(): HTMLElement {
  const crowd = store.profiles.slice(0, 6).map((p) => characterEl(lookOf(p), 72));
  // Hopping mascots greet first-time players before any profile exists.
  const mascots =
    crowd.length > 0
      ? h('div', { class: 'crowd' }, ...crowd)
      : h(
          'div',
          { class: 'mascots' },
          ...[
            { avatar: '🐱', colorCss: '#ef476f' },
            { avatar: '🐶', colorCss: '#ffd166' },
            { avatar: '🐰', colorCss: '#4cc9f0' },
            { avatar: '🐻', colorCss: '#06d6a0' },
          ].map((m) =>
            characterEl(
              { avatar: m.avatar, colorCss: m.colorCss, color: 0, glasses: null, hat: null, dance: 'bounce', name: '' } satisfies Look,
              76,
            ),
          ),
        );
  return screen(
    null,
    h('div', { class: 'logo' }, h('span', {}, '🎮'), candyTitle('Party Minigames')),
    h('div', { class: 'stars-row', 'aria-hidden': 'true' }, '⭐⭐⭐'),
    h('p', { class: 'subtitle' }, `${GAMES.length} action games · 2–4 players · one screen`),
    mascots,
    h(
      'div',
      { class: 'menu' },
      h('button', { class: 'btn big primary', onclick: () => (enterFullscreen(), go('players')) }, '▶ Play'),
      h('button', { class: 'btn big', onclick: () => go('locker') }, '🎒 Locker'),
      h('button', { class: 'btn', onclick: () => go('settings') }, '⚙️ Settings'),
    ),
  );
}
