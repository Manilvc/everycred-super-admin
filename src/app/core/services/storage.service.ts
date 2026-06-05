import { Injectable } from '@angular/core';
import { HttpResponse } from '@angular/common/http';
import CryptoJS from 'crypto-js';
import { environment } from '@environment/environment';

@Injectable({ providedIn: 'root' })
export class StorageService {
  cacheAPIs = new Map<string, HttpResponse<unknown>>();

  private readonly secretKey = environment.encryptedKey ?? 'fallback-dev-key-32chars!!!!!!!!';

  set(key: string, value: unknown) {
    this.setToLocal(key, value);
  }

  setToLocal(key: string, value: unknown) {
    try {
      const json = JSON.stringify(value);
      const encrypted = CryptoJS.AES.encrypt(json, this.secretKey).toString();
      localStorage.setItem(key, encrypted);
    } catch {
      localStorage.setItem(key, JSON.stringify(value));
    }
  }

  getFromLocal<T>(key: string): T | null {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      const bytes = CryptoJS.AES.decrypt(raw, this.secretKey);
      const json = bytes.toString(CryptoJS.enc.Utf8);
      return json ? (JSON.parse(json) as T) : null;
    } catch {
      return null;
    }
  }

  removeFromLocal(key: string) {
    localStorage.removeItem(key);
  }

  clearLocal() {
    localStorage.clear();
  }
}
