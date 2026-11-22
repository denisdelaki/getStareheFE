import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DiningFeatureMenu } from './dining-feature-menu';
import { DINING_MENU_API, MockDiningMenuApi, DiningCartStore } from '@org/dining-data-access';

describe('DiningFeatureMenu', () => {
  let component: DiningFeatureMenu;
  let fixture: ComponentFixture<DiningFeatureMenu>;
  let cartStore: DiningCartStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DiningFeatureMenu],
      providers: [
        provideRouter([]),
        { provide: DINING_MENU_API, useClass: MockDiningMenuApi },
        DiningCartStore,
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DiningFeatureMenu);
    component = fixture.componentInstance;
    cartStore = TestBed.inject(DiningCartStore);
    fixture.detectChanges();
  });

  it('initializes with Lunch menu items and categories', () => {
    expect(component.selectedCategory()).toBe('Lunch');
    expect(component.menuItems().length).toBeGreaterThanOrEqual(4);
  });

  it('adds items to order through cartStore', () => {
    const initialCount = cartStore.itemCount();
    const item = component.menuItems()[0];
    component.addToOrder(item);

    expect(cartStore.itemCount()).toBe(initialCount + 1);
  });

  it('increments and decrements item stepper quantity', () => {
    const itemId = component.menuItems()[0].id;
    expect(component.getItemQty(itemId)).toBe(1);

    component.incrementItemQty(itemId);
    expect(component.getItemQty(itemId)).toBe(2);

    component.decrementItemQty(itemId);
    expect(component.getItemQty(itemId)).toBe(1);
  });
});
