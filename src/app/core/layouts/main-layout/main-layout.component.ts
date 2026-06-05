import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ROUTES } from '@constants/routes.enums';
import { AuthService } from '@services/auth.service';
import { Tooltip } from 'primeng/tooltip';
import { CommonModule } from '@angular/common';

interface NavItem {
  label: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Tooltip, CommonModule],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.scss'
})
export class MainLayoutComponent {
  private readonly authService = inject(AuthService);

  sidebarCollapsed = signal(false);
  routes = ROUTES;

  currentUser = this.authService.currentUser;

  navItems: NavItem[] = [
    { label: 'Dashboard', icon: 'pi pi-home', route: ROUTES.DASHBOARD },
    { label: 'Tenants', icon: 'pi pi-building', route: ROUTES.TENANTS }
  ];

  toggleSidebar() {
    this.sidebarCollapsed.update((v) => !v);
  }
}
