import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ROUTES } from '@constants/routes.enums';
import { TENANT_STATUS, TOASTER_TYPE } from '@constants/app.enums';
import {
  Tenant,
  TenantListParams,
  TenantRecordsStatusFilter,
  resolveTenantId
} from '@models/tenant.model';
import { TenantService } from '@services/tenant.service';
import { ToasterService } from '@services/toaster.service';
import { ConfirmationService } from 'primeng/api';
import { Button } from 'primeng/button';
import { TableModule, TablePageEvent } from 'primeng/table';
import { Select } from 'primeng/select';
import { Tag } from 'primeng/tag';
import { Tooltip } from 'primeng/tooltip';
import { CommonModule } from '@angular/common';
import { OptionDetail } from '@models/common.model';

@Component({
  selector: 'app-tenant-list',
  standalone: true,
  imports: [
    RouterLink,
    FormsModule,
    Button,
    TableModule,
    Select,
    Tag,
    Tooltip,
    CommonModule
  ],
  templateUrl: './tenant-list.component.html',
  styleUrl: './tenant-list.component.scss'
})
export class TenantListComponent implements OnInit {
  private readonly tenantService = inject(TenantService);
  private readonly toasterService = inject(ToasterService);
  private readonly confirmationService = inject(ConfirmationService);

  routes = ROUTES;
  resolveTenantId = resolveTenantId;
  loading = signal(true);
  deletingId = signal<string | null>(null);
  tenants = signal<Tenant[]>([]);
  total = signal(0);

  offset = 0;
  limit = 20;

  selectedStatus: TenantRecordsStatusFilter | '' = '';

  statusOptions: OptionDetail[] = [
    { label: 'All Statuses', value: '' },
    { label: 'Active', value: 'active' },
    { label: 'Inactive', value: 'inactive' }
  ];

  ngOnInit() {
    this.loadTenants();
  }

  loadTenants() {
    this.loading.set(true);

    const params: TenantListParams = {
      offset: this.offset,
      limit: this.limit,
      ...(this.selectedStatus && { status: this.selectedStatus })
    };

    this.tenantService.list(params).subscribe({
      next: (res) => {
        const { list, total } = TenantService.parseListResponse(res);
        this.tenants.set(list);
        this.total.set(total);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  onFilterChange() {
    this.offset = 0;
    this.loadTenants();
  }

  onPageChange(event: TablePageEvent) {
    this.offset = event.first ?? 0;
    this.limit = event.rows;
    this.loadTenants();
  }

  onDelete(tenant: Tenant) {
    const tenantId = resolveTenantId(tenant);
    if (!tenantId) {
      this.toasterService.display('Tenant ID is missing.', TOASTER_TYPE.ERROR);
      return;
    }

    this.confirmationService.confirm({
      header: 'Delete Tenant Configuration',
      message: `Delete KMS configuration for <strong>${tenant.name}</strong>? This cannot be undone.`,
      icon: 'pi pi-exclamation-triangle',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-secondary p-button-outlined',
      acceptLabel: 'Delete',
      rejectLabel: 'Cancel',
      accept: () => {
        this.deletingId.set(tenantId);
        this.tenantService.deleteTenant(tenantId).subscribe({
          next: () => {
            this.toasterService.display(
              'Tenant configuration deleted successfully',
              TOASTER_TYPE.SUCCESS
            );
            this.deletingId.set(null);
            this.loadTenants();
          },
          error: () => this.deletingId.set(null)
        });
      }
    });
  }

  isDeleting(tenant: Tenant): boolean {
    return this.deletingId() === resolveTenantId(tenant);
  }

  statusSeverity(status: string): 'success' | 'warn' | 'danger' | 'secondary' {
    const normalized = status?.toLowerCase();
    if (normalized === TENANT_STATUS.ACTIVE || normalized === 'active') {
      return 'success';
    }
    if (normalized === TENANT_STATUS.PENDING || normalized === 'pending') {
      return 'warn';
    }
    if (normalized === TENANT_STATUS.SUSPENDED || normalized === 'suspended') {
      return 'danger';
    }
    return 'secondary';
  }
}
