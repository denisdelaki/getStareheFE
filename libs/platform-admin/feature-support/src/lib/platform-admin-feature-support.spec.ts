import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PlatformAdminFeatureSupport } from './platform-admin-feature-support';
import { PlatformAdminDataService } from '@org/platform-admin-data-access';
import { PlatformAuthService } from '@org/shared-auth';

describe('PlatformAdminFeatureSupport', () => {
  let component: PlatformAdminFeatureSupport;
  let fixture: ComponentFixture<PlatformAdminFeatureSupport>;
  let dataService: PlatformAdminDataService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlatformAdminFeatureSupport],
      providers: [
        provideRouter([]),
        PlatformAdminDataService,
        PlatformAuthService,
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PlatformAdminFeatureSupport);
    component = fixture.componentInstance;
    dataService = TestBed.inject(PlatformAdminDataService);
    await fixture.whenStable();
  });

  it('should create and render support conversations', () => {
    expect(component).toBeTruthy();
    expect(component.conversations().length).toBeGreaterThan(0);
    expect(component.activeConversation()).toBeTruthy();
  });

  it('should open conversation messages when selected', () => {
    component.selectConversation('sup_conv_2');
    expect(component.selectedConversationId()).toBe('sup_conv_2');
    expect(component.activeConversation()?.tenantName).toBe('Bahari Coast');
  });

  it('should send a reply message into active conversation', () => {
    const sendSpy = jest.spyOn(dataService, 'sendSupportMessage');
    component.selectConversation('sup_conv_1');
    component.replyText.set('We have verified your TLS certificate.');
    component.sendReply();

    expect(sendSpy).toHaveBeenCalledWith('sup_conv_1', 'We have verified your TLS certificate.');
    expect(component.replyText()).toBe('');
  });
});
