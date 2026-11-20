import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-minimal-layout',
  imports: [RouterOutlet],
  templateUrl: './minimal-layout.html',
  styleUrl: './minimal-layout.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MinimalLayout {}
