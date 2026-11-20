import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-member-layout',
  imports: [RouterOutlet],
  templateUrl: './member-layout.html',
  styleUrl: './member-layout.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberLayout {}
