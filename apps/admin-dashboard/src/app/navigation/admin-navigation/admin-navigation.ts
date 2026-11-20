import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-admin-navigation',
  imports: [RouterLink],
  templateUrl: './admin-navigation.html',
  styleUrl: './admin-navigation.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminNavigation {}
