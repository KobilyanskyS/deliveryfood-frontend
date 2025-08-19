import { Component, inject, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RestaurantsService } from "src/app/services/RestaurantsService/restaurants.service";
import { RouterModule } from "@angular/router";
import { PromoComponent } from "src/app/components/promo/promo.component";
import { API_URL } from "src/app/constants/constants";
import { trigger, transition, style, animate } from "@angular/animations";

@Component({
  selector: "app-restaurants",
  standalone: true,
  imports: [CommonModule, RouterModule, PromoComponent],
  templateUrl: "./restaurants-page.component.html",
  styleUrl: "./restaurants-page.component.less",
  providers: [RestaurantsService],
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
export class RestaurantsPageComponent implements OnInit {
  private restaurantsService = inject(RestaurantsService);
  readonly api = API_URL;
  readonly restaurants = this.restaurantsService.restaurants;

  ngOnInit(): void {
    this.restaurantsService.loadAll();
  }
}
