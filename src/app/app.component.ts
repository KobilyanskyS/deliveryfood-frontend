import { Component } from "@angular/core";
import { RouterModule } from "@angular/router";
import { HeaderComponent } from "./components/header/header.component";
import { FooterComponent } from "./components/footer/footer.component";
import { CartModalComponent } from "./components/cart-modal/cart-modal.component";

@Component({
  standalone: true,
  imports: [RouterModule, HeaderComponent, FooterComponent, CartModalComponent],
  selector: "app-root",
  templateUrl: "./app.component.html",
  styleUrl: "./app.component.less",
})
export class AppComponent {
  title = "DeliveryFood";
}
