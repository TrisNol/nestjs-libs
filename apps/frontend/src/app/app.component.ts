import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterModule } from '@angular/router';
import { OrdersFrontendModule } from '@workspace/orders/frontend';
import { CustomersFrontendModule } from '@workspace/customers/frontend';

@Component({
  imports: [RouterModule, OrdersFrontendModule, CustomersFrontendModule],
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  title = 'frontend';
}
