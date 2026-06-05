import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ROUTES } from '@constants/routes.enums';
import { AuthService } from '@services/auth.service';

@Component({
  selector: 'app-logout',
  standalone: true,
  template: ``
})
export class LogoutComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  ngOnInit() {
    this.authService.clearSession();
    this.router.navigate([ROUTES.LOGIN]);
  }
}
