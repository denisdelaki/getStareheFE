import {
  DestroyRef,
  Injectable,
  InjectionToken,
  computed,
  inject,
  signal,
} from '@angular/core';
import { Observable, delay, of } from 'rxjs';
import type {
  ConciergeMessage,
  ConciergeQuickAction,
} from '@org/chatbot-models';

export abstract class ConciergeApi {
  abstract getTranscript(): Observable<readonly ConciergeMessage[]>;
  abstract getQuickActions(): Observable<readonly ConciergeQuickAction[]>;
  abstract reply(text: string): Observable<ConciergeMessage>;
}

export const CONCIERGE_REPLY_DELAY_MS = new InjectionToken<number>(
  'CONCIERGE_REPLY_DELAY_MS',
  { providedIn: 'root', factory: () => 700 }
);

const OCEAN_SUITE_OFFER = {
  slug: 'the-ocean-suite',
  title: 'The Ocean Suite',
  guests: 2,
  nights: 3,
  totalIncludingTaxes: 97440,
  imageUrl: '/assets/images/home/room-ocean-suite.webp',
  imageAlt: 'The Ocean Suite with a canopy bed and sea views',
} as const;

/** Placeholder until the concierge backend / generated client is available. */
@Injectable({ providedIn: 'root' })
export class MockConciergeApi implements ConciergeApi {
  private readonly delayMs = inject(CONCIERGE_REPLY_DELAY_MS);
  private counter = 0;

  getTranscript(): Observable<readonly ConciergeMessage[]> {
    return of<readonly ConciergeMessage[]>([
      {
        id: 'seed-1',
        kind: 'text',
        sender: 'concierge',
        text: 'Karibu, Amelia. How can I make your stay a little more special?',
      },
      {
        id: 'seed-2',
        kind: 'text',
        sender: 'guest',
        text: 'An ocean-view suite for 20–23 Nov?',
      },
      {
        id: 'seed-3',
        kind: 'offer',
        sender: 'concierge',
        text: 'I found something you’ll love.',
        offer: OCEAN_SUITE_OFFER,
      },
    ]);
  }

  getQuickActions(): Observable<readonly ConciergeQuickAction[]> {
    return of([
      { id: 'availability', label: 'Check room availability' },
      { id: 'menu', label: 'View menu' },
      { id: 'spa', label: 'Book a spa session' },
      { id: 'reception', label: 'Talk to reception' },
    ]);
  }

  reply(text: string): Observable<ConciergeMessage> {
    const id = `reply-${++this.counter}`;
    const message: ConciergeMessage = /room|suite|availab|stay|ocean/i.test(text)
      ? {
          id,
          kind: 'offer',
          sender: 'concierge',
          text: 'I found something you’ll love.',
          offer: OCEAN_SUITE_OFFER,
        }
      : {
          id,
          kind: 'text',
          sender: 'concierge',
          text: 'Of course. I’ve passed this to our team, and someone will be in touch shortly.',
        };
    return of(message).pipe(delay(this.delayMs));
  }
}

export const CONCIERGE_API = new InjectionToken<ConciergeApi>('CONCIERGE_API', {
  providedIn: 'root',
  factory: () => new MockConciergeApi(),
});

@Injectable({ providedIn: 'root' })
export class ConciergeStore {
  private readonly api = inject(CONCIERGE_API);
  private readonly destroyRef = inject(DestroyRef);
  private counter = 0;

  readonly messages = signal<readonly ConciergeMessage[]>([]);
  readonly quickActions = signal<readonly ConciergeQuickAction[]>([]);
  readonly typing = signal(false);

  readonly greeting = computed(() => this.messages()[0] ?? null);
  readonly thread = computed(() => this.messages().slice(1));

  constructor() {
    const transcript = this.api.getTranscript().subscribe((m) => this.messages.set(m));
    const actions = this.api.getQuickActions().subscribe((a) => this.quickActions.set(a));
    this.destroyRef.onDestroy(() => {
      transcript.unsubscribe();
      actions.unsubscribe();
    });
  }

  send(text: string): void {
    const trimmed = text.trim();
    if (!trimmed || this.typing()) return;

    this.messages.update((m) => [
      ...m,
      { id: `guest-${++this.counter}`, kind: 'text', sender: 'guest', text: trimmed },
    ]);
    this.typing.set(true);

    const sub = this.api.reply(trimmed).subscribe({
      next: (reply) => this.messages.update((m) => [...m, reply]),
      error: () => this.typing.set(false),
      complete: () => this.typing.set(false),
    });
    this.destroyRef.onDestroy(() => sub.unsubscribe());
  }
}
