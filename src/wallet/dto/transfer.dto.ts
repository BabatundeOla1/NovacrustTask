import { IsNumber, IsOptional, IsPositive, IsString } from 'class-validator';

export class TransferDto {
  @IsString()
  senderId!: string;

  @IsString()
  receiverId!: string;

  @IsNumber()
  @IsPositive()
  amount!: number;

  @IsOptional()
  @IsString()
  idempotencyKey?: string;
}
