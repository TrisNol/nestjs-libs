import { Injectable, Type } from '@nestjs/common';

@Injectable()
export class PlatformModelRegistry {
  private readonly models = new Map<string, Type<unknown>>();

  register<T>(model: Type<T>): void {
    const registered = this.models.get(model.name);
    if (registered && registered !== model) {
      throw new Error(`A different model is already registered as "${model.name}".`);
    }
    this.models.set(model.name, model);
  }

  get(name: string): Type<unknown> | undefined {
    return this.models.get(name);
  }

  getAll(): readonly Type<unknown>[] {
    return [...this.models.values()];
  }
}
