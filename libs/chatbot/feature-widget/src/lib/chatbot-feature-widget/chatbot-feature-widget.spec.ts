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

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
