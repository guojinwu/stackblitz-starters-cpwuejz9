import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { BillingService } from '../billing.service';
import { Transaction } from '../models/transaction.model';

@Component({
  selector: 'billing-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './billing-detail.component.html',
})
export class BillingDetailComponent implements OnInit {
  transaction?: Transaction;
  loading = true;
  errorMsg = '';

  @Output() closePanel = new EventEmitter<void>(); // 👈 add this

  constructor(
    private route: ActivatedRoute,
    private billingService: BillingService,
    private router: Router
  ) {}

  ngOnInit() {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.loading = true;
        this.errorMsg = '';
        this.transaction = undefined;

        this.billingService
          .getTransactionDetails(id)
          .then((tx) => {
            if (tx) this.transaction = tx;
            else this.errorMsg = 'Transaction not found.';
            this.loading = false;
          })
          .catch((error) => {
            this.errorMsg = error.message || 'Failed to load transaction.';
            this.loading = false;
          });
      }
    });
  }

  close() {
    this.router.navigate(['/billing']);
  }
}
