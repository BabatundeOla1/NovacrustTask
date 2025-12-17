import 'reflect-metadata';
import { WalletService } from '../src/wallet/wallet.service';
import { WalletRepository } from '../src/wallet/wallet.repository';
import { IdempotencyStore } from '../src/wallet/idempotency.store';
import { BadRequestException } from '@nestjs/common';

describe('WalletService', () => {
  let service: WalletService;

  beforeEach(() => {
    service = new WalletService(new WalletRepository(), new IdempotencyStore());
  });

  it('creates a wallet with USD and zero balance', () => {
    const wallet = service.createWallet();
    expect(wallet.currency).toBe('USD');
    expect(wallet.balance).toBe(0);
    expect(wallet.id).toBeDefined();
  });

  it('funds a wallet and is idempotent with the same key', () => {
    const wallet = service.createWallet();
    const first = service.fundWallet(wallet.id, 100, 'fund-001');
    expect(first.wallet.balance).toBe(100);
    const second = service.fundWallet(wallet.id, 100, 'fund-001');
    // Should not double-fund; returns cached result with same tx id
    expect(second.wallet.balance).toBe(100);
    expect(second.transaction.id).toBe(first.transaction.id);
  });

  it('transfers funds between wallets and prevents overdraft', () => {
    const a = service.createWallet();
    const b = service.createWallet();
    service.fundWallet(a.id, 100, 'fund-a');
    const { sender, receiver, outTx, inTx } = service.transfer(a.id, b.id, 60, 'tx-001');
    expect(sender.balance).toBe(40);
    expect(receiver.balance).toBe(60);
    expect(outTx.type).toBe('TRANSFER_OUT');
    expect(inTx.type).toBe('TRANSFER_IN');
    // Idempotent transfer (same key) should not move funds again
    const again = service.transfer(a.id, b.id, 60, 'tx-001');
    expect(again.sender.balance).toBe(40);
    expect(again.receiver.balance).toBe(60);
    expect(again.outTx.id).toBe(outTx.id);
    expect(again.inTx.id).toBe(inTx.id);
  });

  it('throws on insufficient funds', () => {
    const a = service.createWallet();
    const b = service.createWallet();
    service.fundWallet(a.id, 10, 'fund-a');
    expect(() => service.transfer(a.id, b.id, 100)).toThrow(BadRequestException);
  });

  it('fetches wallet details with transaction history', () => {
    const w = service.createWallet();
    service.fundWallet(w.id, 50, 'fund-w');
    const details = service.getWalletDetails(w.id);
    expect(details.wallet.balance).toBe(50);
    expect(details.transactions.length).toBe(1);
    expect(details.transactions[0].type).toBe('FUND');
  });
});
