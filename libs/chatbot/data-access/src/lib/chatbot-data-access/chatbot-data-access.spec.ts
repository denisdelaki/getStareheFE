import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChatbotDataAccess } from './chatbot-data-access';

describe('ChatbotDataAccess', () => {
  let component: ChatbotDataAccess;
  let fixture: ComponentFixture<ChatbotDataAccess>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChatbotDataAccess],
    }).compileComponents();

    fixture = TestBed.createComponent(ChatbotDataAccess);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
