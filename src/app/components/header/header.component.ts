import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { Router, RouterModule, NavigationEnd } from "@angular/router";
import { filter } from "rxjs/operators";
import { CartService } from "src/app/services/CartService/cart.service";
import { AuthService } from "src/app/services/AuthService/auth.service";

@Component({
  selector: "app-header",
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: "./header.component.html",
  styleUrl: "./header.component.less",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent {
  private cartService = inject(CartService);
  private auth = inject(AuthService);
  private router = inject(Router);

  readonly total = this.cartService.totalCount;
  readonly isAuthenticated = this.auth.isAuthenticated;

  currentPath = signal<string>(this.router.url);

  constructor() {
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e) => this.currentPath.set(e.urlAfterRedirects || e.url));
  }

  openCart = () => this.cartService.open();

  isLoginPage = () => this.currentPath() === "/login";
}
