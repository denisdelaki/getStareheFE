import { Injectable } from '@angular/core';
import { ApiError, OpenAPI } from '../../generated';
import { request } from '../../generated/core/request';

type VisitStatus = 'requested' | 'confirmed' | 'completed' | 'cancelled';

interface ExperienceVisit {
  id: string;
  experienceId: string;
  title: string;
  startsAt: string;
  status: VisitStatus;
}

export interface MemberVisit extends ExperienceVisit {
  canReview: boolean;
  rating: number | null;
  comment: string;
}

export interface StaffVisit extends ExperienceVisit {
  memberName: string;
}

interface VisitPage<T> {
  items: T[];
  nextCursor: string | null;
}

export function visitError(error: unknown, fallback: string): string {
  const message = error instanceof ApiError ? error.body?.error?.message : null;
  return typeof message === 'string' && message.trim() ? message : fallback;
}

const memberUrl = '/api/v1/member/experience-bookings';
const staffUrl = '/api/v1/admin/experience-bookings';

@Injectable({ providedIn: 'root' })
export class ExperienceBookingsApi {
  myVisits(cursor?: string) {
    return request<VisitPage<MemberVisit>>(OpenAPI, {
      method: 'GET', url: memberUrl, query: { cursor },
    });
  }

  requestVisit(experienceId: string, startsAt: string) {
    return request<MemberVisit>(OpenAPI, {
      method: 'POST', url: memberUrl,
      body: { experienceId, startsAt }, mediaType: 'application/json',
    });
  }

  review(id: string, rating: number, comment: string) {
    return request<MemberVisit>(OpenAPI, {
      method: 'PUT', url: `${memberUrl}/{id}/review`, path: { id },
      body: { rating, comment }, mediaType: 'application/json',
    });
  }

  openVisits(cursor?: string) {
    return request<VisitPage<StaffVisit>>(OpenAPI, {
      method: 'GET', url: staffUrl, query: { cursor },
    });
  }

  changeStatus(id: string, status: Exclude<VisitStatus, 'requested'>) {
    return request<StaffVisit>(OpenAPI, {
      method: 'PATCH', url: `${staffUrl}/{id}/status`, path: { id },
      body: { status }, mediaType: 'application/json',
    });
  }
}
