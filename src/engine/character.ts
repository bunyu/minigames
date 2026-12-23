import Phaser from 'phaser';
import type { Look } from '../core/profiles';

export const FONT = 'Fredoka, ui-rounded, system-ui, "Segoe UI", Roboto, sans-serif';
export const EMOJI_FONT = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';

export function emoji(scene: Phaser.Scene, x: number, y: number, value: string, size: number): Phaser.GameObjects.Text {
  return scene.add
    .text(x, y, value, { fontFamily: EMOJI_FONT, fontSize: `${Math.round(size)}px` })
    .setPadding(0, Math.round(size * 0.15), 0, Math.round(size * 0.1))
    .setOrigin(0.5);
}

export function label(
  scene: Phaser.Scene,
  x: number,
  y: number,
  text: string,
  size: number,
  color = '#ffffff',
): Phaser.GameObjects.Text {
  return scene.add
    .text(x, y, text, {
      fontFamily: FONT,
      fontSize: `${Math.round(size)}px`,
      fontStyle: 'bold',
      color,
      align: 'center',
      stroke: '#00000088',
      strokeThickness: Math.max(2, size / 10),
    })
    .setOrigin(0.5);
}

/**
 * A player's character: coloured disc + animal + optional glasses and hat.
 * `size` is the disc diameter. Rotate the returned container to face a direction.
 */
export function addCharacter(scene: Phaser.Scene, x: number, y: number, look: Look, size: number): Phaser.GameObjects.Container {
  const c = scene.add.container(x, y);
  // Soft drop shadow under the disc (stays put while the body bounces).
  const shadow = scene.add.ellipse(0, size * 0.42, size * 0.82, size * 0.26, 0x1d3557, 0.22);
  const body = scene.add.container(0, 0);
  const disc = scene.add.circle(0, 0, size / 2, look.color).setStrokeStyle(Math.max(2, size * 0.06), 0xffffff);
  // Candy gloss: a soft highlight near the top of the disc.
  const gloss = scene.add.ellipse(-size * 0.16, -size * 0.24, size * 0.42, size * 0.22, 0xffffff, 0.35).setRotation(-0.5);
  const face = emoji(scene, 0, 0, look.avatar, size * 0.6);
  body.add([disc, gloss, face]);
  if (look.glasses) body.add(emoji(scene, 0, -size * 0.04, look.glasses, size * 0.34));
  if (look.hat) body.add(emoji(scene, 0, -size * 0.48, look.hat, size * 0.45));
  c.add([shadow, body]);
  // Gentle squash-and-stretch idle bounce on the inner body, so games can
  // still move/rotate/scale the outer container freely.
  scene.tweens.add({
    targets: body,
    scaleY: 0.94,
    scaleX: 1.05,
    y: size * 0.03,
    duration: 620 + Math.random() * 260,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.InOut',
    delay: Math.random() * 600,
  });
  // Occasional blink: squash the face for a split second.
  const blink = () => {
    if (!face.active) return;
    scene.tweens.add({
      targets: face,
      scaleY: 0.12,
      duration: 70,
      yoyo: true,
      onComplete: () => scene.time.delayedCall(1800 + Math.random() * 3200, blink),
    });
  };
  scene.time.delayedCall(1200 + Math.random() * 3000, blink);
  return c;
}

/** A few soft dust puffs where a character lands, dashes or bumps. Cheap: 5 circles, self-destroying. */
export function dustPuff(scene: Phaser.Scene, x: number, y: number, size = 26): void {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + Math.random() * 0.6;
    const puff = scene.add.circle(x, y, size * (0.22 + Math.random() * 0.16), 0xffffff, 0.55).setDepth(35);
    scene.tweens.add({
      targets: puff,
      x: x + Math.cos(a) * size * 0.9,
      y: y + Math.sin(a) * size * 0.45 - size * 0.2,
      alpha: 0,
      scale: 1.8,
      duration: 380 + Math.random() * 160,
      ease: 'Quad.Out',
      onComplete: () => puff.destroy(),
    });
  }
}

export const CONFETTI_COLORS = [0xef476f, 0xffd166, 0x06d6a0, 0x4cc9f0, 0x9b5de5, 0xff9f6e];

/** Candy confetti burst. Small pieces only — never a full-screen flash. */
export function confetti(scene: Phaser.Scene, x: number, y: number, count = 42): void {
  for (let i = 0; i < count; i++) {
    const w = 6 + Math.random() * 7;
    const piece = scene.add
      .rectangle(x, y, w, w * 0.55, CONFETTI_COLORS[i % CONFETTI_COLORS.length])
      .setDepth(320)
      .setRotation(Math.random() * Math.PI);
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
    const speed = 180 + Math.random() * 340;
    scene.tweens.add({
      targets: piece,
      x: x + Math.cos(angle) * speed * 0.9,
      y: y + Math.sin(angle) * speed * 0.55 + 260,
      rotation: piece.rotation + (Math.random() - 0.5) * 9,
      alpha: { from: 1, to: 0 },
      duration: 950 + Math.random() * 550,
      ease: 'Quad.Out',
      onComplete: () => piece.destroy(),
    });
  }
}
