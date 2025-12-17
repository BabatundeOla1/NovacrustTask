export type Currency = 'USD';

export interface Wallet {
  id: string;
  currency: Currency;
  balance: number;
}
