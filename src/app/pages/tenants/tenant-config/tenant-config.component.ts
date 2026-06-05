import { Component, Input, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { ROUTES } from '@constants/routes.enums';
import { TOASTER_TYPE } from '@constants/app.enums';
import {
  TenantKmsConfig,
  TenantKmsConfigRequest,
  TenantKmsConfigUpdateRequest,
  StorageBackend
} from '@models/tenant.model';
import { TenantService } from '@services/tenant.service';
import { ToasterService } from '@services/toaster.service';
import { OptionDetail } from '@models/common.model';
import { Button } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { SkeletonModule } from 'primeng/skeleton';
import { CommonModule } from '@angular/common';

type TenantConfigFormValue = ReturnType<TenantConfigComponent['form']['getRawValue']>;

@Component({
  selector: 'app-tenant-config',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, CommonModule, Button, InputText, Select, SkeletonModule],
  templateUrl: './tenant-config.component.html',
  styleUrl: './tenant-config.component.scss'
})
export class TenantConfigComponent implements OnInit, OnDestroy {
  @Input() id?: string;

  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly tenantService = inject(TenantService);
  private readonly toasterService = inject(ToasterService);

  routes = ROUTES;
  tenantId = '';
  loading = signal(true);
  hasExistingConfig = signal(false);
  passwordAlreadySet = signal(false);
  recaptchaSecretAlreadySet = signal(false);
  s3AccessKeyAlreadySet = signal(false);
  s3SecretKeyAlreadySet = signal(false);
  saving = signal(false);

  private readonly backendSub: Subscription;

  storageOptions: OptionDetail[] = [
    { label: 'Local', value: 'local' },
    { label: 'S3', value: 's3' }
  ];

  form = this.fb.nonNullable.group({
    db_host: ['', Validators.required],
    db_port: [5432, [Validators.required, Validators.min(1), Validators.max(65535)]],
    db_name: ['', Validators.required],
    db_user: ['', Validators.required],
    db_password: ['', Validators.required],
    storage_backend: ['local', Validators.required],
    s3_access_key: [''],
    s3_secret_key: [''],
    s3_region: [''],
    s3_public_bucket: [''],
    s3_private_bucket: [''],
    s3_base_url: [''],
    proxy_base_url: [''],
    recaptcha_site_key: [''],
    recaptcha_secret_key: ['']
  });

  get f() {
    return this.form.controls;
  }

  get isS3() {
    return this.f.storage_backend.value === 's3';
  }

  get isUpdateMode() {
    return this.hasExistingConfig();
  }

  constructor() {
    this.backendSub = this.f.storage_backend.valueChanges.subscribe(() => {
      this.syncS3Validators();
    });
  }

  ngOnInit() {
    this.tenantId = this.id ?? this.route.snapshot.paramMap.get('id') ?? '';
    if (!this.tenantId) {
      this.loading.set(false);
      return;
    }

    const stateConfig = this.readConfigFromNavigation();
    if (stateConfig) {
      this.applyExistingConfig(stateConfig);
      this.loading.set(false);
      return;
    }

    this.tenantService.getTenantConfig(this.tenantId).subscribe({
      next: (res) => {
        this.applyExistingConfig(res.data);
        this.loading.set(false);
      },
      error: () => {
        this.hasExistingConfig.set(false);
        this.loading.set(false);
      }
    });
  }

  private readConfigFromNavigation(): TenantKmsConfig | null {
    const state = (this.router.lastSuccessfulNavigation?.extras?.state ??
      history.state) as { config?: TenantKmsConfig } | undefined;
    return state?.config ?? null;
  }

  private applyExistingConfig(config: TenantKmsConfig) {
    this.hasExistingConfig.set(true);
    this.patchFormFromConfig(config);
  }

  private patchFormFromConfig(config: TenantKmsConfig) {
    this.passwordAlreadySet.set(config.db_password_set);
    this.recaptchaSecretAlreadySet.set(!!config.recaptcha_secret_key_set);
    this.s3AccessKeyAlreadySet.set(!!config.s3_access_key_set);
    this.s3SecretKeyAlreadySet.set(!!config.s3_secret_key_set);

    if (config.db_password_set) {
      this.f.db_password.removeValidators(Validators.required);
      this.f.db_password.updateValueAndValidity();
    }

    if (config.recaptcha_secret_key_set) {
      this.f.recaptcha_secret_key.removeValidators(Validators.required);
      this.f.recaptcha_secret_key.updateValueAndValidity();
    }

    this.form.patchValue({
      db_host: config.db_host,
      db_port: config.db_port,
      db_name: config.db_name,
      db_user: config.db_user,
      storage_backend: config.storage_backend,
      s3_region: config.s3_region ?? '',
      s3_public_bucket: config.s3_public_bucket ?? '',
      s3_private_bucket: config.s3_private_bucket ?? '',
      s3_base_url: config.s3_base_url ?? '',
      proxy_base_url: config.proxy_base_url ?? '',
      recaptcha_site_key: config.recaptcha_site_key ?? ''
    });

    this.syncS3Validators();
  }

  ngOnDestroy() {
    this.backendSub.unsubscribe();
  }

  private syncS3Validators() {
    const s3Fields = [
      { control: this.f.s3_access_key, alreadySet: this.s3AccessKeyAlreadySet() },
      { control: this.f.s3_secret_key, alreadySet: this.s3SecretKeyAlreadySet() },
      { control: this.f.s3_region, alreadySet: false },
      { control: this.f.s3_public_bucket, alreadySet: false },
      { control: this.f.s3_private_bucket, alreadySet: false }
    ];

    if (this.isS3) {
      s3Fields.forEach(({ control, alreadySet }) => {
        if (!alreadySet) {
          control.addValidators(Validators.required);
        } else {
          control.removeValidators(Validators.required);
        }
      });
    } else {
      [this.f.s3_access_key, this.f.s3_secret_key, this.f.s3_region, this.f.s3_public_bucket, this.f.s3_private_bucket].forEach(
        (ctrl) => {
          ctrl.removeValidators(Validators.required);
          ctrl.reset();
        }
      );
    }

    s3Fields.forEach(({ control }) => control.updateValueAndValidity());
  }

  onSubmit() {
    if (!this.tenantId) {
      this.toasterService.display('Tenant ID is missing. Open config from the tenant list.', TOASTER_TYPE.ERROR);
      return;
    }

    if (!this.validateBeforeSubmit()) {
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    const v = this.form.getRawValue();

    if (this.isUpdateMode) {
      this.tenantService.updateTenantConfig(this.tenantId, this.buildPatchPayload(v)).subscribe({
        next: (res) => {
          this.toasterService.display(
            'Tenant configuration updated successfully',
            TOASTER_TYPE.SUCCESS
          );
          this.saving.set(false);
          this.router.navigate(['/tenants', this.tenantId], {
            state: { config: res.data }
          });
        },
        error: () => this.saving.set(false)
      });
      return;
    }

    const payload: TenantKmsConfigRequest = {
      tenant_id: this.tenantId,
      db_host: v.db_host,
      db_port: v.db_port,
      db_name: v.db_name,
      db_user: v.db_user,
      db_password: v.db_password,
      storage_backend: v.storage_backend as StorageBackend,
      proxy_base_url: v.proxy_base_url || undefined,
      recaptcha_site_key: v.recaptcha_site_key || undefined,
      recaptcha_secret_key: v.recaptcha_secret_key || undefined,
      ...(this.isS3 && {
        s3_access_key: v.s3_access_key,
        s3_secret_key: v.s3_secret_key,
        s3_region: v.s3_region,
        s3_public_bucket: v.s3_public_bucket,
        s3_private_bucket: v.s3_private_bucket,
        s3_base_url: v.s3_base_url || undefined
      })
    };

    this.tenantService.setKmsConfig(payload).subscribe({
      next: (res) => {
        this.toasterService.display(
          'Tenant configuration saved successfully',
          TOASTER_TYPE.SUCCESS
        );
        this.saving.set(false);
        this.hasExistingConfig.set(true);
        this.router.navigate(['/tenants', this.tenantId], {
          state: { config: res.data ?? null }
        });
      },
      error: () => this.saving.set(false)
    });
  }

  private validateBeforeSubmit(): boolean {
    const v = this.form.getRawValue();

    if (!this.isUpdateMode && !v.db_password) {
      this.f.db_password.markAsTouched();
      this.f.db_password.setErrors({ required: true });
      return false;
    }

    if (!this.isUpdateMode && !v.recaptcha_secret_key && !this.recaptchaSecretAlreadySet()) {
      this.f.recaptcha_secret_key.markAsTouched();
      this.f.recaptcha_secret_key.setErrors({ required: true });
      return false;
    }

    if (this.isS3 && !v.s3_access_key && !this.s3AccessKeyAlreadySet()) {
      this.f.s3_access_key.markAsTouched();
      this.f.s3_access_key.setErrors({ required: true });
      return false;
    }

    if (this.isS3 && !v.s3_secret_key && !this.s3SecretKeyAlreadySet()) {
      this.f.s3_secret_key.markAsTouched();
      this.f.s3_secret_key.setErrors({ required: true });
      return false;
    }

    return true;
  }

  private buildPatchPayload(v: TenantConfigFormValue): TenantKmsConfigUpdateRequest {
    const payload: TenantKmsConfigUpdateRequest = {
      db_host: v.db_host,
      db_port: v.db_port,
      db_name: v.db_name,
      db_user: v.db_user,
      storage_backend: v.storage_backend as StorageBackend
    };

    if (v.db_password) {
      payload.db_password = v.db_password;
    }
    if (v.proxy_base_url) {
      payload.proxy_base_url = v.proxy_base_url;
    }
    if (v.recaptcha_site_key) {
      payload.recaptcha_site_key = v.recaptcha_site_key;
    }
    if (v.recaptcha_secret_key) {
      payload.recaptcha_secret_key = v.recaptcha_secret_key;
    }

    if (this.isS3) {
      if (v.s3_access_key) {
        payload.s3_access_key = v.s3_access_key;
      }
      if (v.s3_secret_key) {
        payload.s3_secret_key = v.s3_secret_key;
      }
      if (v.s3_region) {
        payload.s3_region = v.s3_region;
      }
      if (v.s3_public_bucket) {
        payload.s3_public_bucket = v.s3_public_bucket;
      }
      if (v.s3_private_bucket) {
        payload.s3_private_bucket = v.s3_private_bucket;
      }
      if (v.s3_base_url) {
        payload.s3_base_url = v.s3_base_url;
      }
    }

    return payload;
  }
}
