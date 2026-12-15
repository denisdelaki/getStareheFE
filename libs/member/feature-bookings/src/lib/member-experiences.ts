import { DatePipe, TitleCasePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import {
  ApiService, ExperienceBookingsApi, MemberVisit, PublicExperience, visitError,
} from '@org/shared-api-client';

@Component({
  selector: 'lib-member-experiences',
  standalone: true,
  imports: [DatePipe, TitleCasePipe, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './member-experiences.html',
})
export class MemberExperiences implements OnInit {
  private readonly api = inject(ExperienceBookingsApi);
  private readonly route = inject(ActivatedRoute);
  readonly services = signal<PublicExperience[]>([]);
  readonly visits = signal<MemberVisit[]>([]);
  readonly next = signal<string | null>(null);
  readonly loading = signal(false);
  readonly loadingServices = signal(true);
  readonly saving = signal(false);
  readonly catalogError = signal('');
  readonly historyError = signal('');
  readonly requestError = signal('');
  readonly requestSuccess = signal(false);
  readonly editing = signal<string | null>(null);
  readonly reviewError = signal('');
  readonly reviewed = signal<string | null>(null);
  readonly zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  experienceId = '';
  preferred = '';
  rating = 0;
  comment = '';

  ngOnInit(): void {
    void this.loadServices();
    void this.loadVisits();
  }

  async loadServices(): Promise<void> {
    this.loadingServices.set(true);
    this.catalogError.set('');
    try {
      const services = await ApiService.apiV1PublicExperiencesList();
      const selected = this.route.snapshot.paramMap.get('experienceId');
      this.services.set(services);
      if (selected && services.some(service => service.id === selected)) {
        this.experienceId = selected;
      } else if (selected) {
        this.requestError.set('The selected experience is no longer available.');
      }
    } catch (error) {
      this.catalogError.set(visitError(error, 'Could not load experiences.'));
    } finally {
      this.loadingServices.set(false);
    }
  }

  async loadVisits(cursor?: string): Promise<void> {
    this.loading.set(true);
    this.historyError.set('');
    try {
      const page = await this.api.myVisits(cursor);
      this.visits.update(rows => cursor ? [...rows, ...page.items] : page.items);
      this.next.set(page.nextCursor);
    } catch (error) {
      this.historyError.set(visitError(error, 'Could not load bookings.'));
    } finally {
      this.loading.set(false);
    }
  }

  async request(): Promise<void> {
    if (this.saving() || this.loading()) return;
    this.requestSuccess.set(false);
    this.requestError.set('');
    const startsAt = new Date(this.preferred);
    if (!this.experienceId || !(startsAt.getTime() > Date.now())) {
      this.requestError.set('Choose an experience and a future date and time.');
      return;
    }
    this.saving.set(true);
    try {
      const visit = await this.api.requestVisit(this.experienceId, startsAt.toISOString());
      this.visits.update(rows => [visit, ...rows]);
      this.preferred = '';
      this.requestSuccess.set(true);
    } catch (error) {
      this.requestError.set(visitError(error, 'Could not request this booking. Please try again.'));
    } finally {
      this.saving.set(false);
    }
  }

  edit(visit: MemberVisit): void {
    this.rating = visit.rating ?? 0;
    this.comment = visit.comment;
    this.reviewed.set(null);
    this.reviewError.set('');
    this.editing.set(visit.id);
  }

  async submitReview(visit: MemberVisit): Promise<void> {
    if (this.saving() || !visit.canReview || visit.status !== 'completed') return;
    const comment = this.comment.trim();
    if (!this.rating || !comment || comment.length > 1500) {
      this.reviewError.set('Choose a rating and write a review of up to 1,500 characters.');
      return;
    }
    this.reviewError.set('');
    this.saving.set(true);
    try {
      const updated = await this.api.review(visit.id, this.rating, comment);
      this.visits.update(rows => rows.map(row => row.id === visit.id ? updated : row));
      this.editing.set(null);
      this.reviewed.set(visit.id);
    } catch (error) {
      this.reviewError.set(visitError(error, 'Could not save your review. Please try again.'));
    } finally {
      this.saving.set(false);
    }
  }
}
