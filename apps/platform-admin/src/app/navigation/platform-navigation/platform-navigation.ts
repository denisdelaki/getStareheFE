import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-platform-navigation',
  imports: [RouterLink],
  templateUrl: './platform-navigation.html',
  styleUrl: './platform-navigation.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlatformNavigation {}
