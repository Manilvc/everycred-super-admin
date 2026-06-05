import {
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpStatusCode
} from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError } from 'rxjs';

import { TOASTER_TYPE } from '@constants/app.enums';
import { STORAGE } from '@constants/storage.constant';
import { LoggerService } from '@services/logger.service';
import { StorageService } from '@services/storage.service';
import { ToasterService } from '@services/toaster.service';

export const HttpTokenInterceptor: HttpInterceptorFn = (request, next) => {
  const storageService = inject(StorageService);
  const token = storageService.getFromLocal<string>(STORAGE.LOGIN_TOKEN);

  if (token) {
    request = request.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
        'X-Timezone-Offset': String(new Date().getTimezoneOffset()),
        'X-Client-Type': 'super-admin'
      }
    });
  }

  return next(request);
};

let unauthorizedToastShown = false;

export const HttpErrorInterceptor: HttpInterceptorFn = (request, next) => {
  const toasterService = inject(ToasterService);

  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === HttpStatusCode.Unauthorized) {
        if (!unauthorizedToastShown) {
          unauthorizedToastShown = true;
          toasterService.display(
            error.error?.message || 'Unauthorized — check your token configuration.',
            TOASTER_TYPE.ERROR
          );
          setTimeout(() => { unauthorizedToastShown = false; }, 3000);
        }
      } else if (error.error?.message) {
        toasterService.display(error.error.message, TOASTER_TYPE.ERROR);
      }

      const err = new HttpErrorResponse({
        error: error.error,
        statusText: error.message,
        status: error.status
      });
      LoggerService.error(err);
      throw err;
    })
  );
};
