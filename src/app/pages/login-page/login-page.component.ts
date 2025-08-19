import { Component, signal, inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { AuthService } from "src/app/services/AuthService/auth.service";
import { Router } from "@angular/router";
import { AuthResponse } from "src/app/models/auth";

type Mode = "email" | "otp" | "password";

@Component({
  selector: "app-login-page",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./login-page.component.html",
  styleUrl: "./login-page.component.less",
})
export class LoginPageComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  mode = signal<Mode>("email");
  email = signal<string>("");
  otp = signal<string>("");
  password = signal<string>("");
  loading = signal<boolean>(false);
  message = signal<string>("");
  error = signal<string>("");

  sendOtp() {
    this.clearMessages();
    const email = this.email();
    if (!email) {
      this.error.set("Введите email");
      return;
    }
    this.loading.set(true);
    this.auth.requestOtp(email).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.message.set(res?.message || "Код отправлен");
        this.mode.set("otp");
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.error || "Ошибка при отправке кода");
      },
    });
  }

  submitOtp() {
    this.clearMessages();
    const email = this.email();
    const otp = this.otp();
    if (!email || !otp) {
      this.error.set("Введите email и код");
      return;
    }
    this.loading.set(true);
    this.auth.loginWithOtp(email, otp).subscribe({
      next: (res: AuthResponse) => {
        this.loading.set(false);
        if (res && res.tokens) {
          this.auth.saveTokens(res.tokens);
          this.router.navigate(["/restaurants"]);
        } else {
          this.message.set(res?.message || "Успешно");
        }
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.error || "Ошибка входа по коду");
      },
    });
  }

  switchToPassword() {
    this.clearMessages();
    this.mode.set(this.mode() === "password" ? "email" : "password");
  }

  submitPassword() {
    this.clearMessages();
    const email = this.email();
    const pwd = this.password();
    if (!email || !pwd) {
      this.error.set("Введите email и пароль");
      return;
    }
    this.loading.set(true);
    this.auth.loginWithPassword(email, pwd).subscribe({
      next: (res: AuthResponse) => {
        this.loading.set(false);
        if (res && res.tokens) {
          this.auth.saveTokens(res.tokens);
          this.router.navigate(["/restaurants"]);
        } else {
          this.message.set(res?.message || "Успешно");
        }
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.error || "Ошибка входа по паролю");
      },
    });
  }

  clearMessages() {
    this.message.set("");
    this.error.set("");
  }
}
