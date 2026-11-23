import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { AdminDataService } from '@org/hotel-admin-data-access';

@Component({
  selector: 'lib-hotel-admin-feature-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hotel-admin-feature-settings.html',
  styleUrl: './hotel-admin-feature-settings.css',
})
export class HotelAdminFeatureSettings {
  private readonly adminData = inject(AdminDataService);
  private readonly fb = inject(FormBuilder);

  readonly savedMessage = signal<string | null>(null);

  readonly brandConfig = this.adminData.brandConfig;

  readonly brandForm = this.fb.group({
    propertyName: [this.brandConfig().propertyName, [Validators.required]],
    wordmarkText: [this.brandConfig().wordmarkText, [Validators.required]],
    primaryColor: [this.brandConfig().primaryColor, [Validators.required]],
    accentColor: [this.brandConfig().accentColor, [Validators.required]],
    headlineFont: [this.brandConfig().headlineFont, [Validators.required]],
    bodyFont: [this.brandConfig().bodyFont, [Validators.required]],
    domain: [this.brandConfig().domain, [Validators.required]],
    appearance: [this.brandConfig().appearance || 'Light', [Validators.required]],
  });

  saveChanges(): void {
    const val = this.brandForm.value;
    this.adminData.updateBrandSettings({
      propertyName: val.propertyName || 'Starehe House',
      wordmarkText: val.wordmarkText || 'starehe',
      primaryColor: val.primaryColor || '#1C1C1E',
      accentColor: val.accentColor || '#B89B5E',
      headlineFont: val.headlineFont || 'Newsreader',
      bodyFont: val.bodyFont || 'Plus Jakarta Sans',
      domain: val.domain || 'stay.starehehouse.com',
      appearance: (val.appearance as 'Light' | 'Dark' | 'Auto') || 'Light',
    });

    this.savedMessage.set('Brand settings updated successfully.');
    setTimeout(() => this.savedMessage.set(null), 3000);
  }
}
