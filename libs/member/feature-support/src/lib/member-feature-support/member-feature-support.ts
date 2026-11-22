import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MemberStoreService, SupportTicketItem } from '@org/member-data-access';
import { TenantConfigService } from '@org/shared-tenant';

@Component({
  selector: 'lib-member-feature-support',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './member-feature-support.html',
  styleUrl: './member-feature-support.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberFeatureSupport {
  private readonly memberStore = inject(MemberStoreService);
  private readonly tenantConfigService = inject(TenantConfigService);

  readonly tenant = this.tenantConfigService.tenant;
  readonly notifications = this.memberStore.notifications;
  readonly supportTickets = this.memberStore.supportTickets;

  readonly activeTicketId = signal<string | null>(null);
  readonly conversationOpen = signal(false);
  readonly newRequestModalOpen = signal(false);

  readonly replyMessage = signal('');
  readonly newSubject = signal('');
  readonly newInitialMessage = signal('');

  readonly activeTicket = computed<SupportTicketItem | null>(() => {
    const id = this.activeTicketId();
    if (!id) {
      // Default to the active ticket (Ticket #208) as shown in Figma Frame 8
      return this.supportTickets()[0] ?? null;
    }
    return this.supportTickets().find((t) => t.id === id) ?? null;
  });

  markAllAsRead(): void {
    this.memberStore.markAllNotificationsRead();
  }

  openConversation(ticketId: string): void {
    this.activeTicketId.set(ticketId);
    this.conversationOpen.set(true);
  }

  closeConversation(): void {
    this.conversationOpen.set(false);
    this.replyMessage.set('');
  }

  openNewRequest(): void {
    this.newRequestModalOpen.set(true);
  }

  closeNewRequest(): void {
    this.newRequestModalOpen.set(false);
    this.newSubject.set('');
    this.newInitialMessage.set('');
  }

  submitNewRequest(): void {
    const subject = this.newSubject().trim();
    const message = this.newInitialMessage().trim();
    if (!subject || !message) return;

    this.memberStore.createTicket(subject, message);
    this.closeNewRequest();

    // Automatically open the newly created ticket conversation
    const latest = this.supportTickets()[0];
    if (latest) {
      this.openConversation(latest.id);
    }
  }

  sendReply(): void {
    const text = this.replyMessage().trim();
    const ticket = this.activeTicket();
    if (!text || !ticket) return;

    this.memberStore.addTicketMessage(ticket.id, text);
    this.replyMessage.set('');
  }

  sendQuickReply(text: string): void {
    this.replyMessage.set(text);
    this.sendReply();
  }
}
