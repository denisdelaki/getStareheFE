import { TestBed } from '@angular/core/testing';
import { AuthService } from '@org/shared-auth';
import { ExperienceBookingsApi, StaffVisit } from '@org/shared-api-client';
import { ServiceBookings } from './service-bookings';

it('keeps requests on failure and removes completed visits only after server confirmation', async () => {
  const visit: StaffVisit = {
    id: 'visit', status: 'requested', title: 'Spa', startsAt: '2025-01-01T12:00Z',
    experienceId: 'spa', memberName: 'Guest',
  };
  const api = {
    openVisits: jest.fn().mockResolvedValue({ items: [visit], nextCursor: null }),
    changeStatus: jest.fn().mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce({ ...visit, status: 'confirmed' })
      .mockResolvedValueOnce({ ...visit, status: 'completed' }),
  };
  TestBed.configureTestingModule({
    imports: [ServiceBookings],
    providers: [
      { provide: AuthService, useValue: { hasPermission: () => true } },
      { provide: ExperienceBookingsApi, useValue: api },
    ],
  });
  const fixture = TestBed.createComponent(ServiceBookings);
  const queue = fixture.componentInstance;
  await queue.load();
  await queue.update(visit, 'confirmed');
  expect(queue.error()).toBeTruthy();
  expect(queue.visits()[0].status).toBe('requested');
  await queue.update(visit, 'confirmed');
  expect(queue.visits()[0].status).toBe('confirmed');
  const confirm = jest.spyOn(window, 'confirm').mockReturnValue(true);
  try {
    await queue.update(queue.visits()[0], 'completed');
    expect(api.changeStatus).toHaveBeenLastCalledWith('visit', 'completed');
    expect(queue.visits()).toEqual([]);
  } finally {
    confirm.mockRestore();
  }
});
