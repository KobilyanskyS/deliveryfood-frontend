import { Injectable, inject } from "@angular/core";
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpErrorResponse,
} from "@angular/common/http";
import { Observable, throwError, Subject } from "rxjs";
import { catchError, switchMap, filter, take } from "rxjs/operators";
import { AuthService } from "./auth.service";
import { AuthResponse } from "src/app/models/auth";

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private auth = inject(AuthService);

  private refreshInProgress = false;
  private refreshSubject: Subject<string | null> = new Subject<string | null>();

  intercept(
    req: HttpRequest<unknown>,
    next: HttpHandler
  ): Observable<HttpEvent<unknown>> {
    if (req.url.endsWith("login") || req.url.endsWith("refresh")) {
      return next.handle(req);
    }

    const access = this.auth.getAccessToken();
    const authReq = access
      ? req.clone({ setHeaders: { Authorization: `Bearer ${access}` } })
      : req;

    return next.handle(authReq).pipe(
      catchError((err) => {
        if (err instanceof HttpErrorResponse && err.status === 401) {
          if (this.refreshInProgress) {
            return this.refreshSubject.pipe(
              filter((token) => token != null),
              take(1),
              switchMap((token) => {
                const retryReq = token
                  ? req.clone({
                      setHeaders: { Authorization: `Bearer ${token}` },
                    })
                  : req;
                return next.handle(retryReq);
              })
            );
          }

          this.refreshInProgress = true;
          this.refreshSubject.next(null);

          return this.auth.refreshTokens().pipe(
            switchMap((res: AuthResponse) => {
              this.refreshInProgress = false;
              if (res && res.tokens) {
                this.auth.saveTokens(res.tokens);
                const newAccess =
                  (res as any)?.tokens?.accessToken ??
                  (res as any)?.tokens?.access_token;
                this.refreshSubject.next(newAccess ?? null);
                const newReq = req.clone({
                  setHeaders: { Authorization: `Bearer ${newAccess}` },
                });
                return next.handle(newReq);
              } else {
                this.refreshSubject.next(null);
                this.auth.logout();
                return throwError(() => err);
              }
            }),
            catchError((refreshErr: unknown) => {
              this.refreshInProgress = false;
              this.refreshSubject.next(null);
              this.auth.logout();
              return throwError(() => refreshErr);
            })
          );
        }

        return throwError(() => err);
      })
    );
  }
}
