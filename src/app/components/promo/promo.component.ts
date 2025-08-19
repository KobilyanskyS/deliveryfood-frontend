import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { trigger, transition, style, animate } from "@angular/animations";

@Component({
  selector: "app-promo",
  standalone: true,
  imports: [CommonModule],
  templateUrl: "./promo.component.html",
  styleUrl: "./promo.component.less",
  animations: [
    trigger("slideFadeIn", [
      transition(":enter", [
        style({ opacity: 0, transform: "translateY(-40px)" }),
        animate(
          "1000ms ease-out",
          style({ opacity: 1, transform: "translateY(0)" })
        ),
      ]),
    ]),
  ],
})
export class PromoComponent {}
