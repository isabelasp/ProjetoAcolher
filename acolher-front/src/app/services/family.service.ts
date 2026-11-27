import { isDevMode, Injectable } from '@angular/core';
import { apiClient } from '../core/api/api-client';
import { FamilyProfile, FamilyRegistration } from '../core/models/family.models';

const storageKey = 'acolher.family';

@Injectable({ providedIn: 'root' })
export class FamilyService {
  async register(family: FamilyRegistration): Promise<FamilyProfile> {
    if (!isDevMode()) {
      const { data } = await apiClient.post<FamilyProfile>('/families', family);
      return data;
    }

    await new Promise((resolve) => setTimeout(resolve, 400));
    const profile: FamilyProfile = {
      ...family,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem(storageKey, JSON.stringify(profile));
    return profile;
  }
}
