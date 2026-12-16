import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { NxWelcomeComponent } from './nx-welcome.component';
import { RouterModule } from '@angular/router';
import { of } from 'rxjs';
import { OrdersApiService } from '@workspace/orders/frontend';
import { CustomersApiService } from '@workspace/customers/frontend';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent, NxWelcomeComponent, RouterModule.forRoot([])],
      providers: [
        {
          provide: OrdersApiService,
          useValue: { getOrders: () => of([]), createOrder: () => of({}) },
        },
        {
          provide: CustomersApiService,
          useValue: {
            getDashboard: () => of({ customers: [], orders: [] }),
            createCustomer: () => of({}),
            linkOrderToCustomer: () => of({}),
          },
        },
      ],
    }).compileComponents();
  });

  it('should render title', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain(
      'Welcome frontend',
    );
  });

  it(`should have as title 'frontend'`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('frontend');
  });
});
