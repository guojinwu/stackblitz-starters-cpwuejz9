import { Routes, RouterModule } from '@angular/router';
import { BillingDetailComponent } from './billing-detail/billing-detail.component';
import { DashboardComponent } from './dashboard/dashboard.component';

export const routes: Routes = [
  {
    path: '',
    component: DashboardComponent,
    children: [
      { path: 'billingDetails/:id', component: BillingDetailComponent },
    ],
  },
];

export const BillingRoutingModule = RouterModule.forChild(routes);
