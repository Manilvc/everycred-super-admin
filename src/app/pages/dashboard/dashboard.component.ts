import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { API } from '@constants/api.constants';
import { ROUTES } from '@constants/routes.enums';
import { DashboardStats } from '@models/tenant.model';
import { APIResponseModel } from '@models/common.model';
import { Button } from 'primeng/button';
import { CommonModule } from '@angular/common';
import { SkeletonModule } from 'primeng/skeleton';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, Button, CommonModule, SkeletonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  private readonly http = inject(HttpClient);

  routes = ROUTES;
  loading = signal(true);
  stats = signal<DashboardStats | null>(null);

  ngOnInit() {
    this.http.get<APIResponseModel<DashboardStats>>(API.DASHBOARD).subscribe({
      next: (res) => {
        this.stats.set(res.data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }
}
