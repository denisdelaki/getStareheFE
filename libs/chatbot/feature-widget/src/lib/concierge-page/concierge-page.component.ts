import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  PLATFORM_ID,
  effect,
  inject,
  viewChild,
} from '@angular/core';
import { DecimalPipe, isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ConciergeStore } from '@org/chatbot-data-access';
import { SharedUiButton } from '@org/shared-ui-button';
import { SharedUiIcon } from '@org/shared-ui-icon';

@Component({
  selector: 'lib-concierge-page',
  standalone: true,
  imports: [DecimalPipe, RouterLink, SharedUiButton, SharedUiIcon],
  templateUrl: './concierge-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConciergePageComponent {
  protected readonly store = inject(ConciergeStore);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly log = viewChild<ElementRef<HTMLElement>>('log');

  constructor() {
    effect(() => {
      this.store.messages();
      this.store.typing();
      const el = this.log()?.nativeElement;
      if (el && this.isBrowser) {
        queueMicrotask(() => (el.scrollTop = el.scrollHeight));
      }
    });
  }

  protected submit(event: Event, input: HTMLInputElement): void {
    event.preventDefault();
    this.store.send(input.value);
    input.value = '';
  }
}
