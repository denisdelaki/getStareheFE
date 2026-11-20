import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PlatformNavigation } from '../../navigation/platform-navigation/platform-navigation';

@Component({
  selector: 'app-platform-layout',
  imports: [PlatformNavigation, RouterOutlet],
  templateUrl: './platform-layout.html',
  styleUrl: './platform-layout.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlatformLayout {}
