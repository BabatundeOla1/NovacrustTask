import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { WalletService } from './wallet.service';
import { CreateWalletDto } from './dto/create-wallet.dto';
import { FundWalletDto } from './dto/fund-wallet.dto';
import { TransferDto } from './dto/transfer.dto';

@Controller('wallets')
export class WalletController {
  constructor(private service: WalletService) {}

  @Post()
  create(@Body() dto: CreateWalletDto) {
    const currency = dto.currency ?? 'USD';
    const wallet = this.service.createWallet(currency);
    return wallet;
  }

  @Post(':id/fund')
  fund(@Param('id') id: string, @Body() dto: FundWalletDto) {
    const { wallet, transaction } = this.service.fundWallet(id, dto.amount, dto.idempotencyKey);
    return { wallet, transaction };
  }

  @Post('transfer')
  transfer(@Body() dto: TransferDto) {
    const { sender, receiver, outTx, inTx } = this.service.transfer(dto.senderId, dto.receiverId, dto.amount, dto.idempotencyKey);
    return { sender, receiver, outTx, inTx };
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.service.getWalletDetails(id);
  }
}
