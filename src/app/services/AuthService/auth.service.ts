import { inject, Injectable, signal } from "@angular/core";
import { ApiService } from "src/app/services/ApiService/api.service";
import { Observable } from "rxjs";
import { AuthResponse } from "src/app/models/auth";
import { Router } from "@angular/router";

type Tokens = {
  accessToken: string;
  refreshToken: string;
};

const ACCESS_KEY = "access_token";
const REFRESH_KEY = "refresh_token";
const REFRESH_MARGIN_SECONDS = 60;

@Injectable({
  providedIn: "root",
})
export class AuthService {
  private api = inject(ApiService);
  private router = inject(Router);

  constructor() {
    if (this.hasRefreshToken() && this.hasAccessToken()) {
      this.scheduleRefresh();
    }
  }

  readonly isAuthenticated = signal<boolean>(this.hasAccessToken());

  private refreshTimeout: any = null;

  requestOtp(email: string): Observable<AuthResponse> {
    return this.api.post<AuthResponse>("login", { name: email });
  }

  loginWithOtp(email: string, otp_code: string): Observable<AuthResponse> {
    return this.api.post<AuthResponse>("login", {
      name: email,
      otp_code,
    });
  }

  loginWithPassword(email: string, password: string): Observable<AuthResponse> {
    return this.api.post<AuthResponse>("login", {
      name: email,
      password,
    });
  }

  refreshTokens(): Observable<AuthResponse> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      return this.api.post<AuthResponse>("refresh", {
        refresh_token: null as unknown as string,
      });
    }
    return this.api.post<AuthResponse>("refresh", {
      refresh_token: refreshToken,
    });
  }

  saveTokens(tokens: Tokens) {
    const raw = tokens as unknown as {
      accessToken?: string;
      access_token?: string;
      refreshToken?: string;
      refresh_token?: string;
    };
    const access = raw?.accessToken ?? raw?.access_token;
    const refresh = raw?.refreshToken ?? raw?.refresh_token;
    if (access) {
      localStorage.setItem(ACCESS_KEY, access);
    }
    if (refresh) {
      localStorage.setItem(REFRESH_KEY, refresh);
    }
    this.isAuthenticated.set(this.hasAccessToken());
    this.scheduleRefresh();
  }

  logout() {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
    this.isAuthenticated.set(false);
    this.clearRefreshSchedule();
    this.router.navigate(["/restaurants"]);
  }

  getAccessToken(): string | null {
    return localStorage.getItem(ACCESS_KEY);
  }
  private getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_KEY);
  }
  private hasAccessToken(): boolean {
    return !!localStorage.getItem(ACCESS_KEY);
  }
  private hasRefreshToken(): boolean {
    return !!localStorage.getItem(REFRESH_KEY);
  }

  getUserId(): number | null {
    const access = this.getAccessToken();
    const payload = this.decodeJwt(access);
    if (!payload) return null;
    const id =
      (payload as any).sub ??
      (payload as any).id ??
      (payload as any).user_id ??
      (payload as any).userId;
    const n = Number(id);
    return Number.isFinite(n) && !Number.isNaN(n) ? n : null;
  }

  private scheduleRefresh() {
    this.clearRefreshSchedule();

    const access = this.getAccessToken();
    if (!access) {
      return;
    }

    const payload = this.decodeJwt(access);
    if (!payload || !(payload as any).exp) {
      return;
    }

    const expiresAt = (payload as any).exp * 1000;
    const msUntilExpiry = expiresAt - Date.now();
    const msUntilRefresh = Math.max(
      msUntilExpiry - REFRESH_MARGIN_SECONDS * 1000,
      0
    );

    if (msUntilExpiry <= REFRESH_MARGIN_SECONDS * 1000) {
      this.refreshTokens().subscribe({
        next: (res: AuthResponse) => {
          if (res && res.tokens) {
            this.saveTokens(res.tokens);
          } else {
            this.logout();
          }
        },
        error: () => {
          this.logout();
        },
      });
      return;
    }

    this.refreshTimeout = setTimeout(() => {
      this.refreshTokens().subscribe({
        next: (res: AuthResponse) => {
          if (res && res.tokens) {
            this.saveTokens(res.tokens);
          } else {
            this.logout();
          }
        },
        error: () => {
          this.logout();
        },
      });
    }, msUntilRefresh);
  }

  private clearRefreshSchedule() {
    if (this.refreshTimeout) {
      clearTimeout(this.refreshTimeout);
      this.refreshTimeout = null;
    }
  }

  private decodeJwt(token: string | null): any | null {
    if (!token) return null;
    try {
      const parts = token.split(".");
      if (parts.length !== 3) return null;
      const payload = parts[1].replace(/-/g, "+").replace(/_/g, "/");
      const decoded = atob(payload);
      return JSON.parse(decoded);
    } catch {
      return null;
    }
  }
}
