import { inject, Injectable, signal } from "@angular/core";
import { ApiService } from "src/app/services/ApiService/api.service";
import { Order, OrdersResponse, Created } from "src/app/models/order";
import { Observable } from "rxjs";

@Injectable({
  providedIn: "root",
})
export class OrdersService {
  private api = inject(ApiService);
  private readonly _orders = signal<Order[]>([]);
  readonly orders = this._orders.asReadonly();

  loadOrders(userId: number) {
    if (!userId) {
      this._orders.set([]);
      return;
    }

    this.api.get<OrdersResponse>(`orders/${userId}`).subscribe({
      next: (res) => {
        try {
          const list = (res?.orders ?? [])
            .map((it: any) => it?.order)
            .filter(Boolean) as Order[];
          this._orders.set(list);
        } catch {
          this._orders.set([]);
        }
      },
      error: () => {
        this._orders.set([]);
      },
    });
  }

  createOrder(body: {
    order_items: { food_id: number; quantity: number }[];
  }): Observable<Created> {
    return this.api.post<Created>("orders", body);
  }

  clear() {
    this._orders.set([]);
  }
}
