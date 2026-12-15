import {
  ChangeDetectionStrategy,
  Component,
  effect,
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
    propertyName: [this.brandConfig().propertyName || '', [Validators.required]],
    wordmarkText: [this.brandConfig().wordmarkText || '', [Validators.required]],
    primaryColor: [this.brandConfig().primaryColor || '#1C1C1E', [Validators.required]],
    accentColor: [this.brandConfig().accentColor || '#B89B5E', [Validators.required]],
    headlineFont: [this.brandConfig().headlineFont || 'Newsreader', [Validators.required]],
    bodyFont: [this.brandConfig().bodyFont || 'Plus Jakarta Sans', [Validators.required]],
    domain: [this.brandConfig().domain || '', [Validators.required]],
    appearance: [this.brandConfig().appearance || 'Light', [Validators.required]],
  });

  constructor() {
    effect(() => {
      const cfg = this.brandConfig();
      if (!cfg) return;
      this.brandForm.patchValue(
        {
          propertyName: cfg.propertyName || '',
          wordmarkText: cfg.wordmarkText || cfg.propertyName || '',
          primaryColor: cfg.primaryColor || '#1C1C1E',
          accentColor: cfg.accentColor || '#B89B5E',
          headlineFont: cfg.headlineFont || 'Newsreader',
          bodyFont: cfg.bodyFont || 'Plus Jakarta Sans',
          domain: cfg.domain || '',
          appearance: cfg.appearance || 'Light',
        },
        { emitEvent: false },
      );
    });
  }

  saveChanges(): void {
    const val = this.brandForm.value;
    const current = this.brandConfig();
    this.adminData.updateBrandSettings({
      propertyName: val.propertyName || current.propertyName || '',
      wordmarkText: val.wordmarkText || current.wordmarkText || '',
      primaryColor: val.primaryColor || current.primaryColor || '#1C1C1E',
      accentColor: val.accentColor || current.accentColor || '#B89B5E',
      headlineFont: val.headlineFont || current.headlineFont || 'Newsreader',
      bodyFont: val.bodyFont || current.bodyFont || 'Plus Jakarta Sans',
      domain: val.domain || current.domain || '',
      appearance: (val.appearance as 'Light' | 'Dark' | 'Auto') || 'Light',
    });

    this.savedMessage.set('Brand settings updated successfully.');
    setTimeout(() => this.savedMessage.set(null), 3000);
  }
}
