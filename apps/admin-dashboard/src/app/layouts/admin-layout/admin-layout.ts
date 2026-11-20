import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AdminNavigation } from '../../navigation/admin-navigation/admin-navigation';

@Component({
  selector: 'app-admin-layout',
  imports: [AdminNavigation, RouterOutlet],
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminLayout {}
