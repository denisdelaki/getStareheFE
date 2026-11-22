import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { ChatbotFeatureWidget } from '@org/chatbot-feature-widget';

@Component({
  selector: 'app-minimal-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, ChatbotFeatureWidget],
  templateUrl: './minimal-layout.html',
  styleUrl: './minimal-layout.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MinimalLayout {}
