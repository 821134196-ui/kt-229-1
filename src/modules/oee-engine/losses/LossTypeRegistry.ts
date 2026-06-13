import type { LossType, LossCategory } from './types';

export class LossTypeRegistry {
  private lossTypes: Map<string, LossType> = new Map();

  register(lossType: LossType): void {
    this.lossTypes.set(lossType.id, lossType);
  }

  unregister(lossTypeId: string): void {
    this.lossTypes.delete(lossTypeId);
  }

  get(lossTypeId: string): LossType | undefined {
    return this.lossTypes.get(lossTypeId);
  }

  getAll(): LossType[] {
    return Array.from(this.lossTypes.values()).filter(lossType => lossType.isEnabled);
  }

  getByCategory(category: LossCategory): LossType[] {
    return this.getAll().filter(lossType => lossType.category === category);
  }
}
