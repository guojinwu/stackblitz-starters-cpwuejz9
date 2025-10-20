import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DropdownComponent } from '../../shared/dropdown/dropdown.component';
import { Router, NavigationEnd, RouterOutlet } from '@angular/router';
import { BillingService } from '../billing.service';
import { Transaction } from '../models/transaction.model';
import { Status } from '../models/transaction-filters.model';
import {
  BehaviorSubject,
  combineLatest,
  catchError,
  of,
  switchMap,
  tap,
  Subscription,
  filter,
  debounceTime,
  distinctUntilChanged,
} from 'rxjs';

@Component({
  selector: 'dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, DropdownComponent, RouterOutlet],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent {
  private status$ = new BehaviorSubject<Status>('All Status');
  private category$ = new BehaviorSubject<string>('All Categories');
  private search$ = new BehaviorSubject<string>('');
  private sub?: Subscription;
  private routeSub?: Subscription;
  private toastTimer?: ReturnType<typeof setTimeout>;

  transactions: Transaction[] = [];
  loading = true;
  showToast = false;
  toastMessage = '';
  showDetail = false;
  selectedId: string | null = null;
  page = 1;
  pageSize = 10;
  sortDirection: 'asc' | 'desc' = 'desc';

  statusOptions: Status[] = ['All Status', 'Successful', 'Pending', 'Failed'];
  categoryOptions: string[] = [
    'All Categories',
    'Add-ons',
    'API',
    'Domain',
    'License',
    'Security',
    'Services',
    'Software',
    'Storage',
    'Subscription',
    'Support',
  ];

  constructor(private router: Router, private billingService: BillingService) {}

  ngOnInit(): void {
    // Watch route changes for detail page toggle
    this.routeSub = this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e) => {
        this.showDetail = e.urlAfterRedirects.includes(
          '/billing/billingDetails/'
        );
      });

    // Watch filters and search terms
    this.sub = combineLatest([
      this.status$,
      this.category$,
      this.search$.pipe(debounceTime(300), distinctUntilChanged()),
    ])
      .pipe(
        tap(() => (this.loading = true)),

        switchMap(([status, category, query]) => {
          const request$ = query.trim()
            ? this.billingService.searchTransactions(query)
            : this.billingService.getTransactions({ status, category });

          // Handle errors inside the stream
          return request$.pipe(
            catchError((err) => {
              this.toastMessage = err.message || 'Failed to load transactions.';
              this.showToast = true;
              this.loading = false;
              this.transactions = [];

              if (this.toastTimer) clearTimeout(this.toastTimer);
              this.toastTimer = setTimeout(
                () => (this.showToast = false),
                4000
              );

              // Return empty list to keep stream alive
              return of([] as Transaction[]);
            })
          );
        }),

        tap((data) => {
          // Reset to first page when filter/search changes
          this.page = 1;
          this.transactions = data;
          this.loading = false;
        })
      )
      .subscribe();
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
    this.routeSub?.unsubscribe();
    if (this.toastTimer) clearTimeout(this.toastTimer);
  }

  // Dropdown Handlers
  onStatusSelected(status: Status) {
    this.status$.next(status);
  }

  onCategorySelected(category: string) {
    this.category$.next(category);
  }

  onSearchChange(value: string) {
    this.search$.next(value);
  }

  // Sorting
  sortByDate() {
    const dir = this.sortDirection === 'asc' ? -1 : 1;
    this.transactions = [...this.transactions].sort(
      (a, b) => dir * (new Date(a.date).getTime() - new Date(b.date).getTime())
    );
    this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
  }

  // Navigation
  openDetail(id: string) {
    this.router.navigate(['/billing', 'billingDetails', id]);
  }

  // Pagination
  pagedTransactions() {
    const start = (this.page - 1) * this.pageSize;
    return this.transactions.slice(start, start + this.pageSize);
  }

  onPageChange(newPage: number) {
    this.page = newPage;
  }

  // Delete Transaction
  deleteTransaction(id: string, event: Event) {
    event.stopPropagation(); // prevent opening detail view
    this.transactions = this.transactions.filter((t) => t.id !== id);

    this.toastMessage = 'Transaction deleted.';
    this.showToast = true;

    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => (this.showToast = false), 3000);
  }

  // Export to CSV
  exportTransactions() {
    const escapeCsv = (val: string | number) =>
      `"${String(val).replace(/"/g, '""')}"`;

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      ['Date,Description,Category,Payment Method,Amount,Status']
        .concat(
          this.transactions.map(
            (t) =>
              `${escapeCsv(t.date)},${escapeCsv(t.description)},${escapeCsv(
                t.category
              )},${escapeCsv(t.paymentMethod)},${escapeCsv(
                t.amount
              )},${escapeCsv(t.status)}`
          )
        )
        .join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'transactions.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
  }
}
