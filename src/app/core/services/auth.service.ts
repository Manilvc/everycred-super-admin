import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { API } from '@constants/api.constants';
import { STORAGE } from '@constants/storage.constant';
import { AdminDetail } from '@models/auth.model';
import { APIResponseModel } from '@models/common.model';
import { environment } from '@environment/environment';
import { StorageService } from './storage.service';
import { tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly storageService = inject(StorageService);

  currentUser = signal<AdminDetail | null>(null);

  constructor() {
    if (environment.token) {
      // Store the environment token so the HTTP interceptor picks it up,
      // then fetch the user profile.
      this.storageService.setToLocal(STORAGE.LOGIN_TOKEN, environment.token);
      this.loadProfile();
    } else {
      const stored = this.storageService.getFromLocal<AdminDetail>(STORAGE.USER_DATA);
      if (stored) {
        this.currentUser.set(stored);
      }
    }
  }

  private loadProfile(): void {
    this.http
      .get<APIResponseModel<AdminDetail>>(API.PROFILE)
      .pipe(
        tap((res) => {
          this.storageService.setToLocal(STORAGE.USER_DATA, res.data);
          this.currentUser.set(res.data);
        })
      )
      .subscribe();
  }

  isLoggedIn(): boolean {
    return !!(environment.token || this.storageService.getFromLocal<string>(STORAGE.LOGIN_TOKEN));
  }

  clearSession(): void {
    this.storageService.removeFromLocal(STORAGE.USER_DATA);
    this.storageService.removeFromLocal(STORAGE.LOGIN_TOKEN);
    this.storageService.removeFromLocal(STORAGE.FULL_NAME);
    this.storageService.removeFromLocal(STORAGE.USER_ROLES);
    this.currentUser.set(null);
  }
}
