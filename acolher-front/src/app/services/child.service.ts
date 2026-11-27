import { isDevMode, Injectable } from '@angular/core';
import { apiClient } from '../core/api/api-client';
import { ChildProfile, ChildRegistration } from '../core/models/child.models';
const storageKey = 'acolher.children';
@Injectable({ providedIn: 'root' })
export class ChildService {
  async register(child: ChildRegistration): Promise<ChildProfile> {
    if (!isDevMode()) {
      const { data } = await apiClient.post<ChildProfile>('/children', child);
      return data;
    }
    await new Promise((resolve) => setTimeout(resolve, 400));
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]') as ChildProfile[];
    const profile = { ...child, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
    localStorage.setItem(storageKey, JSON.stringify([...saved, profile]));
    return profile;
  }
}
