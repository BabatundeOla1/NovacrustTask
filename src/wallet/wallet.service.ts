import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { WalletRepository } from './wallet.repository';
import { Wallet } from './domain/wallet.entity';
import { IdempotencyStore } from './idempotency.store';

@Injectable()
export class WalletService {
  constructor(private repo: WalletRepository, private idem: IdempotencyStore) {}

  createWallet(currency: 'USD' = 'USD'): Wallet {
    return this.repo.createWallet(currency);
  }

  fundWallet(id: string, amount: number, idempotencyKey?: string) {
    if (amount <= 0) {
      throw new BadRequestException('Amount must be positive');
    }
    const scope = this.idem.makeKey('fund', [id], idempotencyKey);
    const cached = this.idem.get(scope);
    if (cached) return cached;
    try {
      const result = this.repo.fund(id, amount, scope ? { idempotencyKey: idempotencyKey! } : undefined);
      this.idem.set(scope, 'fund', result);
      return result;
    } catch (e: any) {
      if (e?.message === 'WALLET_NOT_FOUND') throw new NotFoundException('Wallet not found');
      throw e;
    }
  }

  transfer(senderId: string, receiverId: string, amount: number, idempotencyKey?: string) {
    if (amount <= 0) {
      throw new BadRequestException('Amount must be positive');
    }
    if (senderId === receiverId) {
      throw new BadRequestException('Sender and receiver must differ');
    }
    const scope = this.idem.makeKey('transfer', [senderId, receiverId], idempotencyKey);
    const cached = this.idem.get(scope);
    if (cached) return cached;
    try {
      const result = this.repo.transfer(senderId, receiverId, amount, scope ? { idempotencyKey: idempotencyKey! } : undefined);
      this.idem.set(scope, 'transfer', result);
      return result;
    } catch (e: any) {
      if (e?.message === 'WALLET_NOT_FOUND') throw new NotFoundException('Wallet not found');
      if (e?.message === 'INSUFFICIENT_FUNDS') throw new BadRequestException('Insufficient balance');
      throw e;
    }
  }

  getWalletDetails(id: string) {
    const wallet = this.repo.getWallet(id);
    if (!wallet) throw new NotFoundException('Wallet not found');
    const transactions = this.repo.getTransactions(id);
    return { wallet, transactions };
  }
}
