import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

const SIZE = 21;
const FINDER = 7;

function hash(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function inFinder(x: number, y: number): { x: number; y: number } | null {
  const corners = [
    { x: 0, y: 0 },
    { x: SIZE - FINDER, y: 0 },
    { x: 0, y: SIZE - FINDER },
  ];
  for (const c of corners) {
    if (x >= c.x - 1 && x <= c.x + FINDER && y >= c.y - 1 && y <= c.y + FINDER) {
      return c;
    }
  }
  return null;
}

/**
 * A decorative, deterministic QR-style pattern for the demo check-in pass.
 * It is NOT a scannable code; replace with a real QR once the pass service exists.
 */
@Component({
  selector: 'lib-demo-check-in-pass',
  standalone: true,
  templateUrl: './demo-check-in-pass.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DemoCheckInPassComponent {
  readonly value = input.required<string>();

  protected readonly size = SIZE;

  protected readonly cells = computed(() => {
    let state = hash(this.value()) || 1;
    const next = (): number => {
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      state >>>= 0;
      return state;
    };

    const cells: { key: string; x: number; y: number }[] = [];
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const finder = inFinder(x, y);
        let on: boolean;
        if (finder) {
          const dx = x - finder.x;
          const dy = y - finder.y;
          if (dx < 0 || dy < 0 || dx >= FINDER || dy >= FINDER) {
            on = false;
          } else {
            const ring = Math.max(Math.abs(dx - 3), Math.abs(dy - 3));
            on = ring === 3 || ring <= 1;
          }
        } else {
          on = (next() & 1) === 1;
        }
        if (on) cells.push({ key: `${x}-${y}`, x, y });
      }
    }
    return cells;
  });
}
