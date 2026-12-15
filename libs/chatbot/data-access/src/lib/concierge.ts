import {
  DestroyRef,
  Injectable,
  InjectionToken,
  computed,
  inject,
  signal,
} from '@angular/core';
import { Observable, of } from 'rxjs';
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
  { providedIn: 'root', factory: () => 0 }
);

@Injectable({ providedIn: 'root' })
export class HttpConciergeApi implements ConciergeApi {
  private counter = 0;

  getTranscript(): Observable<readonly ConciergeMessage[]> {
    return of([]);
  }

  getQuickActions(): Observable<readonly ConciergeQuickAction[]> {
    return of([]);
  }

  reply(_text: string): Observable<ConciergeMessage> {
    return of({
      id: `reply-${++this.counter}`,
      kind: 'text',
      sender: 'concierge',
      text: 'Concierge service is currently connecting to our reception desk.',
    });
  }
}

export const CONCIERGE_API = new InjectionToken<ConciergeApi>('CONCIERGE_API', {
  providedIn: 'root',
  factory: () => new HttpConciergeApi(),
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
