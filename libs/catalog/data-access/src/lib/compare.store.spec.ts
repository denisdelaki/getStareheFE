import { TestBed } from '@angular/core/testing';
import { CompareStore } from './compare.store';

describe('CompareStore', () => {
  let store: CompareStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [CompareStore],
    });
    store = TestBed.inject(CompareStore);
    store.clear();
  });

  it('adds and removes rooms correctly up to limit 3', () => {
    expect(store.count()).toBe(0);
    expect(store.canCompare()).toBe(false);

    expect(store.add('room-1')).toBe(true);
    expect(store.count()).toBe(1);
    expect(store.isSelected('room-1')).toBe(true);
    expect(store.canCompare()).toBe(false);

    expect(store.add('room-2')).toBe(true);
    expect(store.count()).toBe(2);
    expect(store.canCompare()).toBe(true);

    expect(store.add('room-3')).toBe(true);
    expect(store.count()).toBe(3);
    expect(store.isAtLimit()).toBe(true);

    // Attempting to add a 4th room should fail and set alertMessage
    expect(store.add('room-4')).toBe(false);
    expect(store.count()).toBe(3);
    expect(store.alertMessage()).toBe('You can compare up to 3 rooms.');

    store.remove('room-2');
    expect(store.count()).toBe(2);
    expect(store.isSelected('room-2')).toBe(false);
  });

  it('toggles rooms on and off', () => {
    store.toggle('room-1');
    expect(store.isSelected('room-1')).toBe(true);

    store.toggle('room-1');
    expect(store.isSelected('room-1')).toBe(false);
  });
});
