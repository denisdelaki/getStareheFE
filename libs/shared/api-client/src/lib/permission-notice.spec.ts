import { TestBed } from '@angular/core/testing';
import { apiRequest, OpenAPI } from './index';
import { PermissionNoticeComponent, reportPermissionDenied } from './permission-notice';

describe('permission notices', () => {
  const denial = {
    error: { code: 'PERMISSION_DENIED', message: 'You do not have permission to perform this action.' },
  };
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    new PermissionNoticeComponent().dismiss();
  });

  it('shows the server message for a denied mutation and preserves the rejection', async () => {
    const fixture = TestBed.createComponent(PermissionNoticeComponent);
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 403,
      statusText: 'Forbidden',
      headers: new Headers({ 'Content-Type': 'application/json' }),
      json: async () => denial,
    });

    await expect(apiRequest(OpenAPI, { method: 'POST', url: '/test' })).rejects.toMatchObject({
      status: 403,
    });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain(denial.error.message);
    fixture.componentInstance.dismiss();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();
  });

  it('does not conflate other forbidden errors with permission denial', () => {
    const component = new PermissionNoticeComponent();
    reportPermissionDenied(403, { error: { code: 'CAPABILITY_DISABLED', message: 'Disabled' } });
    expect(component.message()).toBe('');
    reportPermissionDenied(403, { error: { code: 'PERMISSION_DENIED' } });
    expect(component.message()).toBe('You do not have permission to perform this action.');
  });

  it('does not notify for background GET requests', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 403,
      statusText: 'Forbidden',
      headers: new Headers({ 'Content-Type': 'application/json' }),
      json: async () => denial,
    });
    await expect(apiRequest(OpenAPI, { method: 'GET', url: '/test' })).rejects.toBeTruthy();
    expect(new PermissionNoticeComponent().message()).toBe('');
  });
});
