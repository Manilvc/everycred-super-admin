import { Component, Input, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ROUTES } from '@constants/routes.enums';
import { Tenant, TenantKmsConfig } from '@models/tenant.model';
import { TenantService } from '@services/tenant.service';
import { Button } from 'primeng/button';
import { Tag } from 'primeng/tag';
import { SkeletonModule } from 'primeng/skeleton';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-tenant-detail',
  standalone: true,
  imports: [RouterLink, Button, Tag, SkeletonModule, CommonModule],
  templateUrl: './tenant-detail.component.html',
  styleUrl: './tenant-detail.component.scss'
})
export class TenantDetailComponent implements OnInit {
  @Input() id?: string;

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly tenantService = inject(TenantService);

  routes = ROUTES;
  tenantId = '';
  loading = signal(true);
  loadError = signal(false);
  config = signal<TenantKmsConfig | null>(null);
  tenantSummary = signal<Tenant | null>(null);

  ngOnInit() {
    this.tenantId = this.id ?? this.route.snapshot.paramMap.get('id') ?? '';
    this.tenantSummary.set(this.readTenantFromNavigation());

    if (!this.tenantId) {
      this.loading.set(false);
      this.loadError.set(true);
      return;
    }

    const stateConfig = this.readConfigFromNavigation();
    if (stateConfig) {
      this.config.set(stateConfig);
      this.loading.set(false);
      return;
    }

    this.loadConfig();
  }

  private readConfigFromNavigation(): TenantKmsConfig | null {
    const state = (this.router.lastSuccessfulNavigation?.extras?.state ??
      history.state) as { config?: TenantKmsConfig } | undefined;
    return state?.config ?? null;
  }

  private loadConfig() {
    this.loading.set(true);
    this.loadError.set(false);

    this.tenantService.getTenantConfig(this.tenantId).subscribe({
      next: (res) => {
        this.config.set(res.data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.loadError.set(true);
      }
    });
  }

  private readTenantFromNavigation(): Tenant | null {
    const state = (this.router.lastSuccessfulNavigation?.extras?.state ??
      history.state) as { tenant?: Tenant } | undefined;
    return state?.tenant ?? null;
  }

  displayValue(value: string | number | null | undefined): string {
    if (value === null || value === undefined || value === '') {
      return '—';
    }
    return String(value);
  }

  displaySet(isSet: boolean | undefined): string {
    return isSet ? 'Configured' : 'Not set';
  }

  statusSeverity(status?: string): 'success' | 'warn' | 'danger' | 'secondary' {
    const normalized = status?.toLowerCase();
    if (normalized === 'active') {
      return 'success';
    }
    if (normalized === 'inactive') {
      return 'secondary';
    }
    return 'secondary';
  }
}
