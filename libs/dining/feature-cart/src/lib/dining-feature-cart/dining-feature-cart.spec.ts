import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DiningFeatureCart } from './dining-feature-cart';
import { DiningCartStore } from '@org/dining-data-access';

describe('DiningFeatureCart', () => {
  let component: DiningFeatureCart;
  let fixture: ComponentFixture<DiningFeatureCart>;
  let cartStore: DiningCartStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DiningFeatureCart],
      providers: [provideRouter([]), DiningCartStore],
    }).compileComponents();

    fixture = TestBed.createComponent(DiningFeatureCart);
    component = fixture.componentInstance;
    cartStore = TestBed.inject(DiningCartStore);
    fixture.detectChanges();
  });

  it('renders cart review with 2 default dishes (total KES 5,040)', () => {
    expect(cartStore.itemCount()).toBe(2);
    expect(cartStore.total()).toBe(5040);
  });

  it('updates delivery options and room number', () => {
    cartStore.setFulfillmentType('dine-in');
    expect(cartStore.fulfillmentType()).toBe('dine-in');

    cartStore.setRoomNumber('Suite 301');
    expect(cartStore.roomNumber()).toBe('Suite 301');
  });
});
