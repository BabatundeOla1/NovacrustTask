import { Injectable } from '@nestjs/common';
import { Wallet } from './domain/wallet.entity';
import { Transaction } from './domain/transaction.entity';
import { randomUUID } from 'crypto';

@Injectable()
export class WalletRepository {
  private wallets = new Map<string, Wallet>();
  private transactionsByWallet = new Map<string, Transaction[]>();

  createWallet(currency: 'USD'): Wallet {
    const id = randomUUID();
    const wallet: Wallet = { id, currency, balance: 0 };
    this.wallets.set(id, wallet);
    this.transactionsByWallet.set(id, []);
    return wallet;
  }

  getWallet(id: string): Wallet | undefined {
    return this.wallets.get(id);
  }

  getTransactions(walletId: string): Transaction[] {
    return this.transactionsByWallet.get(walletId) ?? [];
  }

  private appendTransaction(tx: Transaction) {
    const arr = this.transactionsByWallet.get(tx.walletId);
    if (arr) {
      arr.push(tx);
    } else {
      this.transactionsByWallet.set(tx.walletId, [tx]);
    }
  }

  fund(id: string, amount: number, metadata?: Record<string, string>): { wallet: Wallet; transaction: Transaction } {
    const wallet = this.wallets.get(id);
    if (!wallet) {
      throw new Error('WALLET_NOT_FOUND');
    }
    wallet.balance += amount;
    const tx: Transaction = {
      id: randomUUID(),
      walletId: id,
      type: 'FUND',
      amount,
      currency: wallet.currency,
      timestamp: Date.now(),
      metadata
    };
    this.appendTransaction(tx);
    return { wallet, transaction: tx };
  }

  transfer(senderId: string, receiverId: string, amount: number, metadata?: Record<string, string>): {
    sender: Wallet;
    receiver: Wallet;
    outTx: Transaction;
    inTx: Transaction;
  } {
    const sender = this.wallets.get(senderId);
    const receiver = this.wallets.get(receiverId);
    if (!sender || !receiver) {
      throw new Error('WALLET_NOT_FOUND');
    }
    if (sender.balance < amount) {
      throw new Error('INSUFFICIENT_FUNDS');
    }
    sender.balance -= amount;
    receiver.balance += amount;
    const outTx: Transaction = {
      id: randomUUID(),
      walletId: senderId,
      type: 'TRANSFER_OUT',
      amount,
      currency: sender.currency,
      timestamp: Date.now(),
      metadata: { ...(metadata ?? {}), receiverId }
    };
    const inTx: Transaction = {
      id: randomUUID(),
      walletId: receiverId,
      type: 'TRANSFER_IN',
      amount,
      currency: receiver.currency,
      timestamp: Date.now(),
      metadata: { ...(metadata ?? {}), senderId }
    };
    this.appendTransaction(outTx);
    this.appendTransaction(inTx);
    return { sender, receiver, outTx, inTx };
  }
}
