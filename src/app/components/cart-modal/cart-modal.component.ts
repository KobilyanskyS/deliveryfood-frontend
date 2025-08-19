import { Component, computed, inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import { CartService } from "src/app/services/CartService/cart.service";
import { RouterModule } from "@angular/router";

@Component({
  selector: "app-cart-modal",
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: "./cart-modal.component.html",
  styleUrl: "./cart-modal.component.less",
})
export class CartModalComponent {
  readonly cartService = inject(CartService);

  readonly cart = this.cartService.cart;
  readonly modalOpen = this.cartService.modalOpen;
  close = () => this.cartService.close();
  increment = (id: number) => this.cartService.increment(id);
  decrement = (id: number) => this.cartService.decrement(id);

  readonly total = computed(() =>
    this.cart().reduce((sum, it) => sum + (it.food_price ?? 0) * it.quantity, 0)
  );

  unitPrice(item: { food_price?: number }) {
    return item.food_price ?? 0;
  }
}
