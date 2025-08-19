import { Component, OnInit, signal, inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { ProfileService } from "src/app/services/ProfileService/profile.service";
import { OrdersService } from "src/app/services/OrdersService/orders.service";
import { RestaurantsService } from "src/app/services/RestaurantsService/restaurants.service";
import { AuthService } from "src/app/services/AuthService/auth.service";
import { User } from "src/app/models/user";
import { Router } from "@angular/router";
import { AddressModalComponent } from "src/app/components/address-modal/address-modal.component";
import { trigger, transition, style, animate } from "@angular/animations";

@Component({
  selector: "app-profile-page",
  standalone: true,
  imports: [CommonModule, FormsModule, AddressModalComponent],
  templateUrl: "./profile-page.component.html",
  styleUrl: "./profile-page.component.less",
  animations: [
    trigger("slideFadeIn", [
      transition(":enter", [
        style({ opacity: 0, transform: "translateY(-10px)" }),
        animate(
          "400ms ease-out",
          style({ opacity: 1, transform: "translateY(0)" })
        ),
      ]),
    ]),
  ],
})
export class ProfilePageComponent implements OnInit {
  private profileService = inject(ProfileService);
  private ordersService = inject(OrdersService);
  private restaurantsService = inject(RestaurantsService);
  private authService = inject(AuthService);
  private router = inject(Router);

  readonly modalOpen = this.profileService.modalOpen;
  openModal = () => this.profileService.open();
  closeModal = () => this.profileService.close();
  toggleModal = () => this.profileService.toggle();

  readonly orders = this.ordersService.orders;

  readonly restaurants = this.restaurantsService.restaurants;

  getRestaurantName(id?: number) {
    if (!id) return "";
    const list = this.restaurantsService.restaurants();
    const r = list.find((x: any) => x.id === id);
    return r ? r.name : `Ресторан #${id}`;
  }

  profile = signal<User | null>(null);
  address = signal<string>("");
  loading = signal<boolean>(false);
  error = signal<string>("");
  editMode = signal<boolean>(false);

  private messageTimeout: any = null;

  ngOnInit(): void {
    try {
      this.restaurantsService.loadAll();
    } catch (e) {
      console.warn("[ProfilePage] failed to preload restaurants", e);
    }
    try {
      window.addEventListener("profile-updated", () => {
        this.load();
      });
    } catch (e) {
      console.warn(
        "[ProfilePage] failed to attach profile-updated listener",
        e
      );
    }
    this.load();
  }

  private normalizeUser(u: any): User {
    if (!u) return u;
    const address = u?.address ?? u?.adress ?? "";
    const name = u?.name ?? u?.email ?? "";
    return { ...u, address, name } as User;
  }

  load() {
    this.loading.set(true);
    this.profileService.getProfile().subscribe({
      next: (u) => {
        const normalized = this.normalizeUser(u);
        this.profile.set(normalized);
        this.address.set(normalized.address || "");
        if (normalized?.id) {
          this.ordersService.loadOrders(normalized.id);
        } else {
          this.ordersService.clear();
        }
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err?.error?.error || "Ошибка при получении профиля");
        this.ordersService.clear();
        this.loading.set(false);
      },
    });
  }

  toggleEdit() {
    if (!this.editMode()) {
      this.address.set(this.profile()?.address || "");
    }
    this.editMode.set(!this.editMode());
    this.clearMessages();
  }

  cancelEdit() {
    this.address.set(this.profile()?.address || "");
    this.editMode.set(false);
    this.clearMessages();
  }

  onSubmit(e: Event) {
    e.preventDefault();
    this.save();
  }

  save() {
    this.clearMessages();
    this.loading.set(true);

    const current = this.profile() || ({} as User);
    const optimistic: User = { ...current, address: this.address() };
    this.profile.set(this.normalizeUser(optimistic));

    this.profileService.updateProfile({ address: this.address() }).subscribe({
      next: () => {
        this.load();
        try {
          this.closeModal();
        } catch (e) {
          // ignore
        }

        this.editMode.set(false);
        this.loading.set(false);
      },
      error: (err) => {
        this.load();
        this.error.set(err?.error?.error || "Ошибка при сохранении");
        this.loading.set(false);
      },
    });
  }

  clearMessages() {
    if (this.messageTimeout) {
      clearTimeout(this.messageTimeout);
      this.messageTimeout = null;
    }
    this.error.set("");
  }

  logout = () => this.authService.logout();
}
