import { Component, inject, signal, effect } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { ProfileService } from "src/app/services/ProfileService/profile.service";

@Component({
  selector: "app-address-modal",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./address-modal.component.html",
  styleUrl: "./address-modal.component.less",
})
export class AddressModalComponent {
  private profileService = inject(ProfileService);

  modalOpen = this.profileService.modalOpen;
  address = signal<string>("");
  loading = signal<boolean>(false);
  message = signal<string>("");
  error = signal<string>("");

  private messageTimeout: any = null;

  constructor() {
    effect(() => {
      if (this.modalOpen()) {
        this.profileService.getProfile().subscribe({
          next: (u: any) => {
            this.address.set(u?.address ?? "");
          },
          error: () => {
            this.address.set("");
          },
        });
      }
    });
  }

  close() {
    this.profileService.close();
    this.clearMessages();
  }

  save() {
    this.clearMessages();
    this.loading.set(true);
    this.profileService.updateProfile({ address: this.address() }).subscribe({
      next: () => {
        this.loading.set(false);
        this.message.set("Сохранено");
        this.profileService.close();

        this.profileService.getProfile().subscribe({
          next: (fresh) => {
            try {
              window.dispatchEvent(
                new CustomEvent("profile-updated", { detail: fresh })
              );
            } catch (e) {
              console.warn("[AddressModal] dispatch profile-updated failed", e);
            }
          },
          error: () => {
            try {
              window.dispatchEvent(
                new CustomEvent("profile-updated", {
                  detail: { source: "address-modal" },
                })
              );
            } catch (e) {
              console.warn("[AddressModal] dispatch profile-updated failed", e);
            }
          },
        });

        if (this.messageTimeout) clearTimeout(this.messageTimeout);
        this.messageTimeout = setTimeout(() => {
          this.message.set("");
          this.messageTimeout = null;
        }, 5000);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.error || "Ошибка при сохранении адреса");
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
}
