import { Injectable } from '@angular/core';
import {
  delay,
  map,
  mergeMap,
  Observable,
  of,
  startWith,
  throwError,
} from 'rxjs';
import { Transaction } from './models/transaction.model';
import { mockTransactions } from './models/MOCK_DATA';

@Injectable({ providedIn: 'root' })
export class BillingService {
  private mockTransactions: Transaction[];

  constructor() {
    this.mockTransactions = mockTransactions;
  }

  /**
   * Returns all transactions with optional filtering
   * @param filters Optional filters to apply
   * @returns Observable of filtered transactions
   */

  public getTransactions(filters: {
    status: string;
    category: string;
  }): Observable<Transaction[]> {
    // TODO: Implement filtering logic
    // Use RxJS operators to:
    // 1. Filter transactions based on provided criteria
    // 2. Add artificial delay using delay() operator
    // 3. Handle empty results
    let data = [...this.mockTransactions];
    // Switch it to true to demo error handling.
    const simulateEmpty = false;

    if (filters?.status && filters.status !== 'All Status') {
      data = data.filter(
        (t) => t.status.toLowerCase() === filters.status.toLowerCase()
      );
    }

    if (filters?.category && filters.category !== 'All Categories') {
      data = data.filter(
        (t) => t.category.toLowerCase() === filters.category.toLowerCase()
      );
    }

    if (simulateEmpty) data = [];

    return of(data).pipe(
      delay(1500),
      mergeMap((res): Observable<Transaction[]> => {
        if (res.length === 0) {
          // emit empty array first, then error
          return throwError(
            () => new Error('No transactions found, please try again later')
          ).pipe(startWith([] as Transaction[]));
        }
        return of(res);
      })
    );
  }

  /**
   * Fetches details for a specific transaction
   * @param id Transaction ID
   * @returns Promise with transaction details
   */
  public getTransactionDetails(id: string): Promise<Transaction> {
    // TODO: Implement promise-based detail fetching
    // 1. Find transaction by ID
    // 2. Add artificial delay
    // 3. Handle not found case
    return new Promise((resolve, reject) => {
      // simulate network delay (1.5s)
      setTimeout(() => {
        const transaction = this.mockTransactions.find((t) => t.id === id);
        // Mock Error Case
        // const transaction = this.mockTransactions.find((t) => t.id === '1000');
        if (transaction) {
          resolve(transaction);
        } else {
          reject(
            new Error(
              'Something went wrong, we can’t find this transaction detail.'
            )
          );
        }
      }, 1500);
    });
  }

  /**
   * Searches transactions by description
   * @param query Search query
   * @returns Observable of matching transactions
   */
  public searchTransactions(query: string): Observable<Transaction[]> {
    // TODO: Implement search logic
    // Use RxJS operators to:
    // 1. Filter transactions by description
    // 2. Add debounce time (added on the component side)
    // 3. Handle case-insensitive search
    return of(query).pipe(
      map((q) => {
        let data = [...this.mockTransactions];
        if (q && q.trim() !== '') {
          data = data.filter((t) =>
            t.description.toLowerCase().includes(q.toLowerCase())
          );
        }
        return data;
      })
    );
  }

  public deleteTransaction(id: string): Promise<void> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const index = this.mockTransactions.findIndex((t) => t.id === id);
        if (index > -1) {
          this.mockTransactions.splice(index, 1);
          resolve();
        } else reject(new Error('Transaction not found.'));
      }, 500);
    });
  }
}
