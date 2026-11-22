import {
  ChangeDetectionStrategy,
  Component,
  input,
  signal,
} from '@angular/core';
import { SharedUiIcon } from '@org/shared-ui-icon';

interface ChatMessage {
  readonly sender: 'concierge' | 'user';
  readonly text: string;
}

@Component({
  selector: 'lib-chatbot-feature-widget',
  standalone: true,
  imports: [SharedUiIcon],
  templateUrl: './chatbot-feature-widget.html',
  styleUrl: './chatbot-feature-widget.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChatbotFeatureWidget {
  /** Launcher label: "Ask your concierge" on the home page, "Concierge" elsewhere. */
  readonly label = input('Ask your concierge');
  readonly isOpen = signal(false);
  readonly userMessage = signal('');

  readonly messages = signal<ChatMessage[]>([
    {
      sender: 'concierge',
      text: 'Karibu! Welcome to Starehe House. How can I make your coastal stay a little more special today?',
    },
  ]);

  readonly quickActions: readonly string[] = [
    'Check room availability',
    'View dining menu',
    'Book a spa session',
    'Talk to reception',
  ];

  toggle(): void {
    this.isOpen.update((v) => !v);
  }

  close(): void {
    this.isOpen.set(false);
  }

  sendQuickAction(action: string): void {
    this.messages.update((msgs) => [
      ...msgs,
      { sender: 'user', text: action },
      {
        sender: 'concierge',
        text: `I would be delighted to assist with "${action}". Our reception and concierge team have noted your inquiry.`,
      },
    ]);
  }

  sendMessage(text: string): void {
    const trimmed = text.trim();
    if (!trimmed) return;

    this.messages.update((msgs) => [
      ...msgs,
      { sender: 'user', text: trimmed },
      {
        sender: 'concierge',
        text: 'Thank you. Our team is ready to assist you anytime during your stay.',
      },
    ]);
  }
}
