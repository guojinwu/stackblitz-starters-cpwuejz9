import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, RouterOutlet } from '@angular/router';
import { routes } from './billing/billing-routing.module';
import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: `<router-outlet></router-outlet>`,
})
export class App {}

// Handle page reloads directly on /billing/billingDetails/*
const currentPath = window.location.pathname;

// Detect browser reloads (not Angular navigation)
const navEntries = performance.getEntriesByType(
  'navigation'
) as PerformanceNavigationTiming[];
const isReload = navEntries.length > 0 && navEntries[0].type === 'reload';

// If reloaded on a detail page, redirect to billing list
if (isReload && currentPath.startsWith('/billing/billingDetails')) {
  window.location.replace(`${window.location.origin}/billing`);
} else {
  bootstrapApplication(App, {
    providers: [
      provideRouter([
        {
          path: 'billing',
          children: routes,
        },
        { path: '**', redirectTo: 'billing' },
      ]),
    ],
  });
}
