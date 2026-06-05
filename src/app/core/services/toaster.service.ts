import { Injectable, inject } from '@angular/core';
import { MessageService } from 'primeng/api';
import { TOASTER_TYPE } from '@constants/app.enums';

@Injectable({ providedIn: 'root' })
export class ToasterService {
  private readonly messageService = inject(MessageService);

  display(message: string, type: TOASTER_TYPE = TOASTER_TYPE.SUCCESS, title?: string) {
    this.messageService.add({
      severity: type,
      summary: title ?? this.defaultTitle(type),
      detail: message,
      life: 4000
    });
  }

  private defaultTitle(type: TOASTER_TYPE): string {
    const map: Record<TOASTER_TYPE, string> = {
      [TOASTER_TYPE.SUCCESS]: 'Success',
      [TOASTER_TYPE.ERROR]: 'Error',
      [TOASTER_TYPE.WARN]: 'Warning',
      [TOASTER_TYPE.INFO]: 'Info'
    };
    return map[type];
  }
}
