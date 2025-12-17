import { Injectable } from '@nestjs/common';

type StoredResult = {
  kind: 'fund' | 'transfer';
  key: string;
  result: any;
  createdAt: number;
};

@Injectable()
export class IdempotencyStore {
  private store = new Map<string, StoredResult>();

  makeKey(kind: 'fund' | 'transfer', parts: string[], idempotencyKey?: string): string | undefined {
    if (!idempotencyKey) return undefined;
    return `${kind}:${parts.join(':')}:${idempotencyKey}`;
  }

  get(key?: string): any | undefined {
    if (!key) return undefined;
    return this.store.get(key)?.result;
  }

  set(key?: string, kind?: 'fund' | 'transfer', result?: any) {
    if (!key || !kind) return;
    this.store.set(key, { kind, key, result, createdAt: Date.now() });
  }
}
