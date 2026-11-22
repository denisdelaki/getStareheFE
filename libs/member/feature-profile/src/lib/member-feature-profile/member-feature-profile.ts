import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MemberStoreService } from '@org/member-data-access';

@Component({
  selector: 'lib-member-feature-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './member-feature-profile.html',
  styleUrl: './member-feature-profile.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberFeatureProfile {
  private readonly fb = inject(FormBuilder);
  private readonly memberStore = inject(MemberStoreService);

  readonly savedToast = signal(false);

  readonly form = this.fb.group({
    firstName: [this.memberStore.profile().firstName, Validators.required],
    lastName: [this.memberStore.profile().lastName, Validators.required],
    email: [{ value: this.memberStore.profile().email, disabled: true }],
    pillowPreference: [this.memberStore.profile().pillowPreference],
    dietaryNeeds: [this.memberStore.profile().dietaryNeeds],
    preferredLanguage: [this.memberStore.profile().preferredLanguage],
    communication: [this.memberStore.profile().communication],
    rememberPreferences: [this.memberStore.profile().rememberPreferences],
    notifyBookingsOrders: [this.memberStore.profile().notifyBookingsOrders],
    sendOccasionalOffers: [this.memberStore.profile().sendOccasionalOffers],
  });

  save(): void {
    if (this.form.invalid) return;
    const val = this.form.getRawValue();
    this.memberStore.updateProfile({
      firstName: val.firstName || '',
      lastName: val.lastName || '',
      pillowPreference: val.pillowPreference || '',
      dietaryNeeds: val.dietaryNeeds || '',
      preferredLanguage: val.preferredLanguage || '',
      communication: val.communication || '',
      rememberPreferences: !!val.rememberPreferences,
      notifyBookingsOrders: !!val.notifyBookingsOrders,
      sendOccasionalOffers: !!val.sendOccasionalOffers,
    });

    this.savedToast.set(true);
    setTimeout(() => this.savedToast.set(false), 3000);
  }
}
