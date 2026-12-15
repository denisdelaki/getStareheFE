import { DatePipe, TitleCasePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { AuthService } from '@org/shared-auth';
import { ExperienceBookingsApi, StaffVisit, visitError } from '@org/shared-api-client';

@Component({
  selector: 'lib-service-bookings',
  standalone: true,
  imports: [DatePipe, TitleCasePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="space-y-4 text-sm">
      <div class="flex justify-between">
        <h1 class="text-3xl font-serif">Service bookings</h1>
        <button type="button" class="underline" [disabled]="busy()" (click)="load()">Refresh</button>
      </div>
      <p>Confirm the requested time with the member. Mark a visit completed only after the service has been provided.</p>
      @if (error()) { <p role="alert" class="text-red-800">{{ error() }}</p> }
      @if (message()) { <p role="status">{{ message() }}</p> }
      @for (visit of visits(); track visit.id) {
        <article class="flex flex-wrap items-center justify-between gap-4 bg-white rounded-2xl border p-5">
          <div>
            <h2 class="font-serif text-lg">{{ visit.title }} · {{ visit.memberName }}</h2>
            <p>{{ visit.startsAt | date:'medium' }} ({{ zone }}) · {{ visit.status | titlecase }}</p>
          </div>
          @if (auth.hasPermission('bookings:write')) {
            <div class="flex gap-4">
              @if (visit.status === 'requested') {
                <button type="button" class="rounded-xl px-4 py-2 bg-stone-900 text-white"
                  [disabled]="busy()" (click)="update(visit, 'confirmed')">Confirm</button>
              } @else if (visit.status === 'confirmed') {
                <button type="button" class="rounded-xl px-4 py-2 bg-stone-900 text-white"
                  [disabled]="busy()" (click)="update(visit, 'completed')">Mark completed</button>
              }
              <button type="button" class="underline" [disabled]="busy()" (click)="update(visit, 'cancelled')">Cancel booking</button>
            </div>
          }
        </article>
      } @empty {
        @if (!busy() && !error()) { <p>No open service bookings.</p> }
      }
      @if (busy()) {
        <p role="status">Updating bookings...</p>
      } @else if (next(); as cursor) {
        <button type="button" class="underline" (click)="load(cursor)">Show more bookings</button>
      }
    </section>
  `,
})
export class ServiceBookings implements OnInit {
  readonly auth = inject(AuthService);
  private readonly api = inject(ExperienceBookingsApi);
  readonly visits = signal<StaffVisit[]>([]);
  readonly next = signal<string | null>(null);
  readonly error = signal('');
  readonly message = signal('');
  readonly busy = signal(false);
  readonly zone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  ngOnInit(): void {
    void this.load();
  }

  async load(cursor?: string): Promise<void> {
    this.busy.set(true);
    this.error.set('');
    this.message.set('');
    try {
      const page = await this.api.openVisits(cursor);
      this.visits.update(rows => cursor ? [...rows, ...page.items] : page.items);
      this.next.set(page.nextCursor);
    } catch (error) {
      this.error.set(visitError(error, 'Could not load service bookings.'));
    } finally {
      this.busy.set(false);
    }
  }

  async update(visit: StaffVisit, status: 'confirmed' | 'completed' | 'cancelled'): Promise<void> {
    if (this.busy()) return;
    if (status === 'cancelled' && !window.confirm(`Cancel ${visit.title} for ${visit.memberName}?`)) return;
    if (status === 'completed' && !window.confirm(`Has ${visit.memberName} used ${visit.title}? This will unlock their review.`)) return;
    this.busy.set(true);
    this.error.set('');
    this.message.set('');
    try {
      const saved = await this.api.changeStatus(visit.id, status);
      this.visits.update(rows => saved.status === 'confirmed'
        ? rows.map(row => row.id === saved.id ? saved : row)
        : rows.filter(row => row.id !== saved.id));
      this.message.set(`${saved.title} for ${saved.memberName}: ${saved.status}.`);
    } catch (error) {
      this.error.set(visitError(error, 'Could not update this booking. Please refresh and try again.'));
    } finally {
      this.busy.set(false);
    }
  }
}
