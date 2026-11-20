import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChatbotUi } from './chatbot-ui';

describe('ChatbotUi', () => {
  let component: ChatbotUi;
  let fixture: ComponentFixture<ChatbotUi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChatbotUi],
    }).compileComponents();

    fixture = TestBed.createComponent(ChatbotUi);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
