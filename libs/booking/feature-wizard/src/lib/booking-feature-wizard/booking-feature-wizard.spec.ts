import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BookingFeatureWizard } from './booking-feature-wizard';
import { StaySearchStore } from '@org/booking-data-access';
import { ROOMS_API, MockRoomsApi } from '@org/catalog-data-access';
import { STABLE_CLOCK } from '@org/booking-util';

describe('BookingFeatureWizard', () => {
  let component: BookingFeatureWizard;
  let fixture: ComponentFixture<BookingFeatureWizard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingFeatureWizard],
      providers: [
        provideRouter([]),
        { provide: ROOMS_API, useClass: MockRoomsApi },
        { provide: STABLE_CLOCK, useValue: '2026-11-20' },
        StaySearchStore,
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BookingFeatureWizard);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('initializes at Step 0 (Dates & guests) with 3 nights default', () => {
    expect(component.currentStep()).toBe(0);
    expect(component.nights()).toBe(3);
    expect(component.roomSubtotal()).toBe(84000); // 3 * 28000
    expect(component.taxes()).toBe(13440); // 16% of 84000
    expect(component.total()).toBe(97440);
  });

  it('steps through the wizard forward and backward', () => {
    component.nextStep();
    expect(component.currentStep()).toBe(1);

    component.nextStep();
    expect(component.currentStep()).toBe(2);

    component.prevStep();
    expect(component.currentStep()).toBe(1);
  });

  it('toggles add-ons and updates total price dynamically', () => {
    component.toggleAddOn('airport-transfer'); // 4500
    expect(component.isAddOnSelected('airport-transfer')).toBe(true);
    expect(component.extrasSubtotal()).toBe(4500);

    const expectedSubtotal = 84000 + 4500;
    const expectedTaxes = Math.round(expectedSubtotal * 0.16);
    expect(component.combinedSubtotal()).toBe(expectedSubtotal);
    expect(component.total()).toBe(expectedSubtotal + expectedTaxes);
  });

  it('selects payment methods', () => {
    component.selectPaymentMethod('card');
    expect(component.paymentMethod()).toBe('card');

    component.selectPaymentMethod('mpesa');
    expect(component.paymentMethod()).toBe('mpesa');
  });
});
