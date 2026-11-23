import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PlatformAdminDataService } from '@org/platform-admin-data-access';

@Component({
  selector: 'lib-platform-admin-feature-support',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './platform-admin-feature-support.html',
  styleUrl: './platform-admin-feature-support.css',
})
export class PlatformAdminFeatureSupport {
  readonly dataService = inject(PlatformAdminDataService);

  readonly conversations = this.dataService.supportConversations;
  readonly selectedConversationId = signal<string>('sup_conv_1');
  readonly statusFilter = signal<string>('all');
  readonly replyText = signal<string>('');

  readonly activeConversation = computed(() => {
    const list = this.conversations();
    return list.find((c) => c.id === this.selectedConversationId()) || list[0] || null;
  });

  readonly filteredConversations = computed(() => {
    const sf = this.statusFilter().toLowerCase();
    return this.conversations().filter((c) => {
      if (sf === 'all') return true;
      return c.status.toLowerCase() === sf;
    });
  });

  selectConversation(id: string) {
    this.selectedConversationId.set(id);
  }

  sendReply() {
    const text = this.replyText().trim();
    const active = this.activeConversation();
    if (!text || !active) return;

    this.dataService.sendSupportMessage(active.id, text);
    this.replyText.set('');
  }
}
