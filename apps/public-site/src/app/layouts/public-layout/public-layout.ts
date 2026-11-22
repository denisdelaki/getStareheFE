import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { SharedUiButton } from '@org/shared-ui-button';

interface NavItem {
  readonly label: string;
  readonly path: string;
}

@Component({
  selector: 'app-public-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, SharedUiButton],
  templateUrl: './public-layout.html',
  styleUrl: './public-layout.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublicLayout {
  readonly currentYear = new Date().getFullYear();
  readonly mobileMenuOpen = signal(false);

  readonly navItems: readonly NavItem[] = [
    { label: 'Our story', path: '/story' },
    { label: 'Stay', path: '/search' },
    { label: 'Dine', path: '/dine' },
    { label: 'Experiences', path: '/experiences' },
    { label: 'Gallery', path: '/gallery' },
  ];

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }
}
