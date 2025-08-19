import { Injectable, signal, computed } from "@angular/core";

export type CartItem = {
  food_id: number;
  food_name: string;
  food_price: number;
  quantity: number;
};

const CART_KEY = "cart_items";

@Injectable({
  providedIn: "root",
})
export class CartService {
  private _cart = signal<CartItem[]>(this.readFromStorage());
  readonly cart = this._cart.asReadonly();

  readonly totalCount = computed(() =>
    this._cart().reduce((sum, it) => sum + it.quantity, 0)
  );

  readonly modalOpen = signal<boolean>(false);

  open() {
    this.modalOpen.set(true);
  }

  close() {
    this.modalOpen.set(false);
  }

  toggle() {
    this.modalOpen.set(!this.modalOpen());
  }

  private readFromStorage(): CartItem[] {
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
      return [];
    } catch {
      return [];
    }
  }

  private persist(items: CartItem[]) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
      // игнорировать ошибки storage
    }
    this._cart.set(items);
  }

  add(food_id: number, food_name: string, food_price: number) {
    const items = [...this._cart()];
    const idx = items.findIndex((i) => i.food_id === food_id);
    if (idx >= 0) {
      items[idx] = { ...items[idx], quantity: items[idx].quantity + 1 };
    } else {
      items.push({ food_id, food_name, food_price, quantity: 1 });
    }
    this.persist(items);
  }

  increment(food_id: number) {
    const items = [...this._cart()];
    const idx = items.findIndex((i) => i.food_id === food_id);
    if (idx >= 0) {
      items[idx] = { ...items[idx], quantity: items[idx].quantity + 1 };
      this.persist(items);
    }
  }

  decrement(food_id: number) {
    const items = [...this._cart()];
    const idx = items.findIndex((i) => i.food_id === food_id);
    if (idx >= 0) {
      const nextQty = items[idx].quantity - 1;
      if (nextQty <= 0) {
        items.splice(idx, 1);
      } else {
        items[idx] = { ...items[idx], quantity: nextQty };
      }
      this.persist(items);
    }
  }

  setQuantity(food_id: number, quantity: number) {
    const items = [...this._cart()];
    const idx = items.findIndex((i) => i.food_id === food_id);
    if (idx >= 0) {
      if (quantity <= 0) {
        items.splice(idx, 1);
      } else {
        items[idx] = { ...items[idx], quantity };
      }
      this.persist(items);
    } else if (quantity > 0) {
      // если не существует — добавить
      // имя неизвестно в этом методе; пропустить добавление без имени
    }
  }

  remove(food_id: number) {
    const items = this._cart().filter((i) => i.food_id !== food_id);
    this.persist(items);
  }

  clear() {
    this.persist([]);
  }

  getQuantity(food_id: number): number {
    const item = this._cart().find((i) => i.food_id === food_id);
    return item ? item.quantity : 0;
  }
}
