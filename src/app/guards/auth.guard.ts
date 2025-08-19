import { CanActivateFn, Router } from "@angular/router";
import { inject } from "@angular/core";
import { AuthService } from "src/app/services/AuthService/auth.service";

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  try {
    const isAuth = auth.isAuthenticated();
    if (isAuth) {
      return true;
    }
    return router.parseUrl("login");
  } catch (e) {
    return router.parseUrl("login");
  }
};
