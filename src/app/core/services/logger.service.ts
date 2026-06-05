import { Injectable } from '@angular/core';
import { environment } from '@environment/environment';

@Injectable({ providedIn: 'root' })
export class LoggerService {
  static log(message: unknown, ...args: unknown[]) {
    if (!environment.production) {
      console.warn('[LOG]', message, ...args);
    }
  }

  static error(error: unknown) {
    console.error('[ERROR]', error);
  }
}
