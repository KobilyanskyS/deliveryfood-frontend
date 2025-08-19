import { Component, inject, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ActivatedRoute } from "@angular/router";
import { RestaurantsService } from "src/app/services/RestaurantsService/restaurants.service";
import { Restaurant } from "src/app/models/restaurant";
import { API_URL } from "src/app/constants/constants";
import { CartService } from "src/app/services/CartService/cart.service";
import { trigger, transition, style, animate } from "@angular/animations";

@Component({
  selector: "app-restaurant-page",
  standalone: true,
  imports: [CommonModule],
  templateUrl: "./restaurant-page.component.html",
  styleUrl: "./restaurant-page.component.less",
  animations: [
    trigger("cardAppearUp", [
      transition(":enter", [
        style({ opacity: 0, transform: "translateY(20px)" }),
        animate(
          "1000ms ease-out",
          style({ opacity: 1, transform: "translateY(0)" })
        ),
      ]),
    ]),
  ],
})
export class RestaurantPageComponent implements OnInit {
  readonly api = API_URL;
  restaurantsService = inject(RestaurantsService);
  route = inject(ActivatedRoute);
  restaurantId: number | null = null;
  cartService = inject(CartService);

  get restaurant(): Restaurant | undefined {
    if (this.restaurantId === null) return undefined;
    return this.restaurantsService
      .restaurants()
      .find((r) => r.id === this.restaurantId);
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = params.get("id");
      if (id !== null) {
        this.restaurantId = +id;

        if (this.restaurantsService.restaurants().length === 0) {
          this.restaurantsService.loadAll();
        }

        this.restaurantsService.loadMenu(this.restaurantId);
      }
    });
  }
}
