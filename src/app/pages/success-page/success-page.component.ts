import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterModule } from "@angular/router";

@Component({
  selector: "app-success-page",
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: "./success-page.component.html",
  styleUrl: "./success-page.component.less",
})
export class SuccessPageComponent {}
