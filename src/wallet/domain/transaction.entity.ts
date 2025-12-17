export type TransactionType = 'FUND' | 'TRANSFER_OUT' | 'TRANSFER_IN';

export interface Transaction {
  id: string;
  walletId: string;
  type: TransactionType;
  amount: number;
  currency: 'USD';
  timestamp: number;
  metadata?: Record<string, string>;
}
