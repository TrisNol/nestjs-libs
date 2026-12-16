import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { OrdersFrontendModule } from '@workspace/orders/frontend';

@Component({
  imports: [RouterModule, OrdersFrontendModule],
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  title = 'frontend';
}
