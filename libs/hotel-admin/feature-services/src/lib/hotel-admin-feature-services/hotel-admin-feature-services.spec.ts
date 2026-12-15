import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AdminDataService } from '@org/hotel-admin-data-access';
import { ApiError } from '@org/shared-api-client';
import type { ServiceItem } from '@org/shared-types';
import { HotelAdminFeatureServices } from './hotel-admin-feature-services';

describe('HotelAdminFeatureServices', () => {
  let component: HotelAdminFeatureServices;
  let fixture: ComponentFixture<HotelAdminFeatureServices>;
  let createService: jest.Mock;

  beforeEach(async () => {
    createService = jest.fn().mockImplementation(async (item: ServiceItem) => ({
      ...item, id: 'service-1', tenantId: 'tenant-1',
    }));
    await TestBed.configureTestingModule({
      imports: [HotelAdminFeatureServices],
      providers: [
        provideRouter([]),
        { provide: AdminDataService, useValue: { services: signal([]), createService } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(HotelAdminFeatureServices);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  function selectFiles(files: File[]): Promise<void> {
    const input = document.createElement('input');
    input.type = 'file';
    Object.defineProperty(input, 'files', { value: files });
    return component.onPhotosSelected({ target: input } as unknown as Event);
  }

  it('reads multiple photos and sends their base64 data when publishing', async () => {
    component.showAddForm();
    component.serviceForm.patchValue({ name: 'Coastal yoga' });
    await selectFiles([
      new File(['first'], 'first.jpg', { type: 'image/jpeg' }),
      new File(['second'], 'second.png', { type: 'image/png' }),
    ]);

    expect(component.photos().map((photo) => photo.data)).toEqual([
      'data:image/jpeg;base64,Zmlyc3Q=',
      'data:image/png;base64,c2Vjb25k',
    ]);
    await component.publishService();
    expect(createService).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Coastal yoga', status: 'published' }),
      ['data:image/jpeg;base64,Zmlyc3Q=', 'data:image/png;base64,c2Vjb25k'],
    );
    expect(component.viewMode()).toBe('published');
    expect(component.photos()).toEqual([]);
  });

  it('retains the form and photos when the API rejects the save', async () => {
    createService.mockRejectedValue(new Error('offline'));
    component.showAddForm();
    component.serviceForm.patchValue({ name: 'Spa' });
    await selectFiles([new File(['photo'], 'spa.png', { type: 'image/png' })]);
    await component.saveDraft();
    expect(component.viewMode()).toBe('add');
    expect(component.serviceForm.value.name).toBe('Spa');
    expect(component.photos()).toHaveLength(1);
    expect(component.saveError()).toBeTruthy();
  });

  it('shows the permission message when publishing is denied', async () => {
    createService.mockRejectedValue(new ApiError(
      { method: 'POST', url: '/services' },
      {
        url: '/services', ok: false, status: 403, statusText: 'Forbidden',
        body: { error: { code: 'PERMISSION_DENIED', message: 'You do not have permission to perform this action.' } },
      },
      'Forbidden',
    ));
    component.showAddForm();
    component.serviceForm.patchValue({ name: 'Spa' });
    await component.publishService();
    expect(component.viewMode()).toBe('add');
    expect(component.saveError()).toBe('You do not have permission to perform this action.');
  });

  it('rejects invalid files, oversized files and excess photos', async () => {
    await selectFiles([new File(['x'], 'bad.svg', { type: 'image/svg+xml' })]);
    expect(component.photoError()).toContain('JPG or PNG');
    await selectFiles([new File([new Uint8Array(10 * 1024 * 1024 + 1)], 'big.png', { type: 'image/png' })]);
    expect(component.photoError()).toContain('10 MB');
    await selectFiles(Array.from({ length: 6 }, (_, index) =>
      new File(['x'], `${index}.png`, { type: 'image/png' }),
    ));
    expect(component.photoError()).toContain('5 photos');
    expect(component.photos()).toHaveLength(0);
  });

  it('allows removing a selected photo', async () => {
    await selectFiles([new File(['photo'], 'spa.png', { type: 'image/png' })]);
    component.removePhoto(0);
    expect(component.photos()).toEqual([]);
  });
});
