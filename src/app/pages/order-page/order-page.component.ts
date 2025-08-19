import { Component, OnInit, signal, inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { CartService } from "src/app/services/CartService/cart.service";
import { OrdersService } from "src/app/services/OrdersService/orders.service";
import { ProfileService } from "src/app/services/ProfileService/profile.service";
import { Router } from "@angular/router";
import { AddressModalComponent } from "src/app/components/address-modal/address-modal.component";
import { trigger, transition, style, animate } from "@angular/animations";

@Component({
  selector: "app-order-page",
  standalone: true,
  imports: [CommonModule, FormsModule, AddressModalComponent],
  templateUrl: "./order-page.component.html",
  styleUrl: "./order-page.component.less",
  animations: [
    trigger("slideFadeIn", [
      transition(":enter", [
        style({ opacity: 0, transform: "translateY(-40px)" }),
        animate(
          "700ms ease-out",
          style({ opacity: 1, transform: "translateY(0)" })
        ),
      ]),
    ]),
  ],
})
export class OrderPageComponent implements OnInit {
  private cartService = inject(CartService);
  private ordersService = inject(OrdersService);
  private profileService = inject(ProfileService);
  private router = inject(Router);

  readonly cart = this.cartService.cart;

  address = signal<string>("");
  loading = signal<boolean>(false);
  message = signal<string>("");
  error = signal<string>("");

  readonly modalOpen = this.profileService.modalOpen;
  openModal = () => this.profileService.open();
  closeModal = () => this.profileService.close();

  private messageTimeout: any = null;

  ngOnInit(): void {
    this.profileService.getProfile().subscribe({
      next: (u) => {
        this.address.set((u as any)?.address ?? "");
      },
      error: () => {
        this.address.set("");
      },
    });

    window.addEventListener("profile-updated", (ev: any) => {
      const detail = ev?.detail;
      if (detail && detail.address !== undefined) {
        this.address.set(detail.address ?? "");
        return;
      }
      this.profileService.getProfile().subscribe({
        next: (u) => this.address.set((u as any)?.address ?? ""),
        error: () => {
          /* no-op */
        },
      });
    });
  }

  totalPrice(): number {
    return this.cart().reduce(
      (sum, it) => sum + (it.food_price ?? 0) * (it.quantity ?? 0),
      0
    );
  }

  saveAddress() {
    this.clearMessages();
    this.loading.set(true);
    this.profileService.updateProfile({ address: this.address() }).subscribe({
      next: (u) => {
        this.address.set((u as any)?.address ?? this.address());
        this.loading.set(false);
        this.closeModal();
        this.showMessage("Сохранено", 5000);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.error || "Ошибка при сохранении адреса");
      },
    });
  }

  placeOrder() {
    this.clearMessages();

    const items = this.cart().map((it) => ({
      food_id: it.food_id,
      quantity: it.quantity,
    }));

    if (items.length === 0) {
      this.error.set("Корзина пуста");
      return;
    }

    const body = { order_items: items };

    this.loading.set(true);
    this.ordersService.createOrder(body).subscribe({
      next: () => {
        this.loading.set(false);
        try {
          this.cartService.clear();
        } catch (e) {
          console.warn("Failed to clear cart after order", e);
        }
        this.router.navigate(["/success"]);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.error || "Ошибка при создании заказа");
      },
    });
  }

  clearMessages() {
    if (this.messageTimeout) {
      clearTimeout(this.messageTimeout);
      this.messageTimeout = null;
    }
    this.message.set("");
    this.error.set("");
  }

  private showMessage(text: string, ms = 3000) {
    this.message.set(text);
    if (this.messageTimeout) clearTimeout(this.messageTimeout);
    this.messageTimeout = setTimeout(() => {
      this.message.set("");
      this.messageTimeout = null;
    }, ms);
  }
}
