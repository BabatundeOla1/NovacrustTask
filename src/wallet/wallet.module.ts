import { Module } from '@nestjs/common';
import { WalletController } from './wallet.controller';
import { WalletService } from './wallet.service';
import { WalletRepository } from './wallet.repository';
import { IdempotencyStore } from './idempotency.store';

@Module({
  controllers: [WalletController],
  providers: [WalletService, WalletRepository, IdempotencyStore]
})
export class WalletModule {}
