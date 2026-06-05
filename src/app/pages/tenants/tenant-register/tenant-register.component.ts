import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

import { ROUTES } from '@constants/routes.enums';
import { TOASTER_TYPE } from '@constants/app.enums';
import { TenantRegisterRequest } from '@models/tenant.model';
import { TenantService } from '@services/tenant.service';
import { ToasterService } from '@services/toaster.service';

import { Button } from 'primeng/button';
import { InputText } from 'primeng/inputtext';

@Component({
  selector: 'app-tenant-register',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, Button, InputText],
  templateUrl: './tenant-register.component.html',
  styleUrl: './tenant-register.component.scss'
})
export class TenantRegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly tenantService = inject(TenantService);
  private readonly router = inject(Router);
  private readonly toasterService = inject(ToasterService);

  routes = ROUTES;
  loading = false;

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    subdomain: [
      '',
      [
        Validators.required,
        Validators.pattern(/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/)
      ]
    ],
    domain: [
      '',
      [
        Validators.required,
        Validators.pattern(/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/)
      ]
    ]
  });

  get f() {
    return this.form.controls;
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    const v = this.form.getRawValue();

    const payload: TenantRegisterRequest = {
      name: v.name,
      subdomain: v.subdomain,
      domain: v.domain
    };

    this.tenantService.register(payload).subscribe({
      next: () => {
        this.toasterService.display('Tenant registered successfully', TOASTER_TYPE.SUCCESS);
        this.router.navigate([ROUTES.TENANTS]);
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  onCancel() {
    this.router.navigate([ROUTES.TENANTS]);
  }
}
