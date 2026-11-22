import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MemberReward, MemberStoreService } from '@org/member-data-access';
import { ConfirmDialogComponent, ProgressBarComponent } from '@org/member-ui';
import { TenantConfigService } from '@org/shared-tenant';

@Component({
  selector: 'lib-member-feature-loyalty',
  standalone: true,
  imports: [CommonModule, ProgressBarComponent, ConfirmDialogComponent],
  templateUrl: './member-feature-loyalty.html',
  styleUrl: './member-feature-loyalty.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberFeatureLoyalty {
  private readonly memberStore = inject(MemberStoreService);
  private readonly tenantConfigService = inject(TenantConfigService);

  readonly tenant = this.tenantConfigService.tenant;
  readonly profile = this.memberStore.profile;
  readonly rewards = this.memberStore.rewards;
  readonly pointsJourney = this.memberStore.pointsJourney;

  readonly selectedReward = signal<MemberReward | null>(null);
  readonly showRedeemDialog = signal(false);
  readonly copiedReferral = signal(false);

  readonly progressPercent = computed(() => {
    const prof = this.profile();
    if (prof.nextTierPoints <= 0) return 100;
    return Math.round((prof.points / prof.nextTierPoints) * 100);
  });

  promptRedeem(reward: MemberReward): void {
    if (this.profile().points < reward.pointsCost) return;
    this.selectedReward.set(reward);
    this.showRedeemDialog.set(true);
  }

  confirmRedeem(): void {
    const reward = this.selectedReward();
    if (reward) {
      this.memberStore.redeemReward(reward.id);
    }
    this.showRedeemDialog.set(false);
    this.selectedReward.set(null);
  }

  dismissRedeem(): void {
    this.showRedeemDialog.set(false);
    this.selectedReward.set(null);
  }

  copyReferral(): void {
    const code = this.profile().referralCode;
    navigator?.clipboard?.writeText(code).then(() => {
      this.copiedReferral.set(true);
      setTimeout(() => this.copiedReferral.set(false), 2000);
    });
  }
}
