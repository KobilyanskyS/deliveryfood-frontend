import { inject, Injectable, signal } from "@angular/core";
import { Observable } from "rxjs";
import { ApiService } from "src/app/services/ApiService/api.service";
import { User } from "src/app/models/user";
import { AuthService } from "src/app/services/AuthService/auth.service";

@Injectable({
  providedIn: "root",
})
export class ProfileService {
  private api = inject(ApiService);
  private auth = inject(AuthService);

  readonly modalOpen = signal<boolean>(false);

  open() {
    this.modalOpen.set(true);
  }

  close() {
    this.modalOpen.set(false);
  }

  toggle() {
    this.modalOpen.set(!this.modalOpen());
  }

  getProfile(id?: number): Observable<User> {
    const userId = id ?? this.auth.getUserId();
    if (!userId) {
      throw new Error("User id is not available");
    }
    return this.api.get<User>(`profile/${userId}`);
  }

  updateProfile(data: Partial<User>, id?: number): Observable<User> {
    const userId = id ?? this.auth.getUserId();
    if (!userId) {
      throw new Error("User id is not available");
    }
    return this.api.put<User>(`profile/`, data);
  }
}
