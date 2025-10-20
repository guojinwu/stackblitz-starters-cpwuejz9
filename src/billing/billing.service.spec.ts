import { describe, it, expect, beforeEach } from 'vitest';
import { BillingService } from './billing.service';
import { firstValueFrom } from 'rxjs';

describe('BillingService', () => {
  let service: BillingService;

  beforeEach(() => {
    service = new BillingService();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getTransactions', () => {
    it('should return all transactions when no filters provided', async () => {
      const data = await firstValueFrom(
        service.getTransactions({
          status: 'All Status',
          category: 'All Categories',
        })
      );
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThan(0);
    });

    it('should filter by status', async () => {
      const data = await firstValueFrom(
        service.getTransactions({
          status: 'successful',
          category: 'All Categories',
        })
      );
      expect(data.every((t) => t.status === 'successful')).toBe(true);
    });

    it('should filter by category', async () => {
      const data = await firstValueFrom(
        service.getTransactions({ status: 'All Status', category: 'Utilities' })
      );
      expect(data.every((t) => t.category === 'Utilities')).toBe(true);
    });
  });

  describe('searchTransactions', () => {
    it('should return all when query empty', async () => {
      const data = await firstValueFrom(service.searchTransactions(''));
      expect(data.length).toBeGreaterThan(0);
    });

    it('should filter case-insensitively by description', async () => {
      const query = 'rent';
      const data = await firstValueFrom(service.searchTransactions(query));
      const allMatch = data.every((t) =>
        t.description.toLowerCase().includes(query)
      );
      expect(allMatch).toBe(true);
    });
  });

  describe('deleteTransaction', () => {
    it('should delete existing transaction', async () => {
      const existing = service['mockTransactions'][0];
      await service.deleteTransaction(existing.id);
      const stillExists = service['mockTransactions'].some(
        (t) => t.id === existing.id
      );
      expect(stillExists).toBe(false);
    });

    it('should reject when transaction not found', async () => {
      await expect(service.deleteTransaction('not_exist')).rejects.toThrow(
        /Transaction not found/
      );
    });
  });
});
