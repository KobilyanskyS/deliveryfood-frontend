import { inject, Injectable, signal } from "@angular/core";
import { ApiService } from "../ApiService/api.service";
import { Restaurant } from "src/app/models/restaurant";
import { Food } from "src/app/models/food";

@Injectable({
  providedIn: "root",
})
export class RestaurantsService {
  api = inject(ApiService);
  private readonly _restaurants = signal<Restaurant[]>([]);
  readonly restaurants = this._restaurants.asReadonly();

  private readonly _food = signal<Food[]>([]);
  readonly food = this._food.asReadonly();

  loadAll() {
    this.api.get<Restaurant[]>("restaurants").subscribe({
      next: (data) => this._restaurants.set(data),
      error: (err) => {
        console.error("Ошибка при загрузке ресторанов:", err);
        this._restaurants.set([]);
      },
    });
  }

  loadMenu(id: number | string) {
    this.api.get<Food[]>(`restaurants/${id}`).subscribe({
      next: (data) => this._food.set(data),
      error: (err) => {
        console.error("Ошибка при загрузке меню:", err);
        this._food.set([]);
      },
    });
  }
}
