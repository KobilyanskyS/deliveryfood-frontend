import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { API_URL } from "src/app/constants/constants";

@Injectable({
  providedIn: "root",
})
export class ApiService {
  http = inject(HttpClient);
  get<T>(url: string) {
    return this.http.get<T>(API_URL + url);
  }
  post<T>(url: string, body: unknown) {
    return this.http.post<T>(API_URL + url, body);
  }
  put<T>(url: string, body: unknown) {
    return this.http.put<T>(API_URL + url, body);
  }
}
