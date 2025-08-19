import { Route } from "@angular/router";
import { RestaurantsPageComponent } from "./pages/restaurants-page/restaurants-page.component";
import { RestaurantPageComponent } from "./pages/restaurant-page/restaurant-page.component";
import { LoginPageComponent } from "./pages/login-page/login-page.component";
import { ProfilePageComponent } from "./pages/profile-page/profile-page.component";
import { OrderPageComponent } from "./pages/order-page/order-page.component";
import { authGuard } from "./guards/auth.guard";
import { SuccessPageComponent } from "./pages/success-page/success-page.component";
import { NotFoundPageComponent } from "./pages/not-found-page/not-found-page.component";

export const appRoutes: Route[] = [
  {
    path: "login",
    title: "DeliveryFood - Вход",
    component: LoginPageComponent,
  },
  {
    path: "restaurants",
    title: "DeliveryFood - Рестораны",
    component: RestaurantsPageComponent,
  },
  {
    path: "restaurants/:id",
    title: "DeliveryFood - Меню",
    component: RestaurantPageComponent,
  },
  {
    path: "profile",
    title: "DeliveryFood - Профиль",
    component: ProfilePageComponent,
    canActivate: [authGuard],
  },
  {
    path: "order",
    title: "DeliveryFood Заказ",
    component: OrderPageComponent,
    canActivate: [authGuard],
  },
  {
    path: "success",
    title: "DeliveryFood - Заказ создан",
    component: SuccessPageComponent,
    canActivate: [authGuard],
  },
  {
    path: "",
    redirectTo: "/restaurants",
    pathMatch: "full",
  },
  {
    path: "**",
    title: "DeliveryFood - Страница не найдена",
    component: NotFoundPageComponent,
  },
];
