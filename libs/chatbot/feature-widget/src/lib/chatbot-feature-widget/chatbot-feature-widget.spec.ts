import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChatbotFeatureWidget } from './chatbot-feature-widget';

describe('ChatbotFeatureWidget', () => {
  let component: ChatbotFeatureWidget;
  let fixture: ComponentFixture<ChatbotFeatureWidget>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChatbotFeatureWidget],
    }).compileComponents();

    fixture = TestBed.createComponent(ChatbotFeatureWidget);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create with closed state', () => {
    expect(component).toBeTruthy();
    expect(component.isOpen()).toBe(false);
  });

  it('should toggle open/close on launcher click', () => {
    component.toggle();
    expect(component.isOpen()).toBe(true);

    component.close();
    expect(component.isOpen()).toBe(false);
  });

  it('should append user and concierge messages', () => {
    const initialCount = component.messages().length;
    component.sendMessage('What time is breakfast?');

    expect(component.messages().length).toBe(initialCount + 2);
    expect(component.messages()[initialCount].sender).toBe('user');
    expect(component.messages()[initialCount].text).toBe('What time is breakfast?');
    expect(component.messages()[initialCount + 1].sender).toBe('concierge');
  });

  it('uses a configurable launcher label', () => {
    fixture.detectChanges();
    const button = (fixture.nativeElement as HTMLElement).querySelector('button');
    expect(button?.getAttribute('aria-label')).toBe('Ask your concierge');

    fixture.componentRef.setInput('label', 'Concierge');
    fixture.detectChanges();
    expect(button?.getAttribute('aria-label')).toBe('Concierge');
    expect(button?.textContent?.trim()).toBe('Concierge');
  });
});
