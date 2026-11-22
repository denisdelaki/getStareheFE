import { firstValueFrom, of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import type { ConciergeMessage } from '@org/chatbot-models';
import {
  CONCIERGE_API,
  CONCIERGE_REPLY_DELAY_MS,
  ConciergeStore,
  MockConciergeApi,
} from './concierge';

describe('ConciergeStore', () => {
  const reply: ConciergeMessage = {
    id: 'r1',
    kind: 'text',
    sender: 'concierge',
    text: 'Happy to help.',
  };

  function create(): ConciergeStore {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: CONCIERGE_API,
          useValue: {
            getTranscript: () => of<readonly ConciergeMessage[]>([{ ...reply, id: 'g' }]),
            getQuickActions: () => of([{ id: 'a', label: 'View menu' }]),
            reply: () => of(reply),
          },
        },
      ],
    });
    return TestBed.inject(ConciergeStore);
  }

  it('loads the transcript and quick actions', () => {
    const store = create();
    expect(store.greeting()?.id).toBe('g');
    expect(store.thread()).toEqual([]);
    expect(store.quickActions().map((a) => a.label)).toEqual(['View menu']);
  });

  it('appends the guest message and the concierge reply', () => {
    const store = create();
    store.send('  Hello  ');
    const thread = store.thread();
    expect(thread.map((m) => m.sender)).toEqual(['guest', 'concierge']);
    expect(thread[0].text).toBe('Hello');
    expect(store.typing()).toBe(false);
  });

  it('ignores blank messages', () => {
    const store = create();
    store.send('   ');
    expect(store.thread()).toEqual([]);
  });
});

describe('MockConciergeApi', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: CONCIERGE_REPLY_DELAY_MS, useValue: 0 }],
    });
  });

  it('seeds the design transcript', async () => {
    const api = TestBed.inject(MockConciergeApi);
    const transcript = await firstValueFrom(api.getTranscript());
    expect(transcript.map((m) => m.text)).toEqual([
      'Karibu, Amelia. How can I make your stay a little more special?',
      'An ocean-view suite for 20–23 Nov?',
      'I found something you’ll love.',
    ]);
    expect(transcript[2].kind).toBe('offer');
  });

  it('offers a room for stay requests and a handover for anything else', async () => {
    const api = TestBed.inject(MockConciergeApi);
    expect((await firstValueFrom(api.reply('Check room availability'))).kind).toBe('offer');
    expect((await firstValueFrom(api.reply('Talk to reception'))).kind).toBe('text');
  });
});
