import { Component, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { BottomNavigation } from '../../components/bottom-navigation/bottom-navigation';
import type { AuthUser } from '../../core/models/auth.models';
import type { FamilyProfile } from '../../core/models/family.models';
import type { ChildProfile } from '../../core/models/child.models';

@Component({
  selector: 'app-perfil', standalone: true, imports: [BottomNavigation, RouterLink],
  templateUrl: './perfil.html', styleUrl: './perfil.css',
})
export class Perfil {
  protected readonly familyName = signal('Família Silva');
  protected readonly email = signal('contato@familiasilva.com');
  protected readonly childName = signal('Lucas');
  protected readonly childAge = signal('6 anos');
  protected readonly supportLevel = signal('Nível 2');
  protected readonly dialog = signal<'edit' | 'about' | null>(null);
  protected readonly editFamilyName = signal('Família Silva');
  protected readonly editEmail = signal('contato@familiasilva.com');
  protected readonly editChildName = signal('Lucas');
  protected readonly editBirthDate = signal('');
  protected readonly editSupportLevel = signal('Nível 2');

  constructor(private readonly router: Router) { this.loadProfile(); }

  protected openEdit(): void {
    this.editFamilyName.set(this.familyName());
    this.editEmail.set(this.email());
    this.editChildName.set(this.childName());
    this.editBirthDate.set(this.getSavedChild()?.birthDate ?? '');
    this.editSupportLevel.set(this.supportLevel());
    this.dialog.set('edit');
  }

  protected saveProfile(): void {
    const familyLabel = this.editFamilyName().trim() || 'Minha família';
    const familyData = this.readJson<Partial<FamilyProfile>>('acolher.family', {});
    localStorage.setItem('acolher.family', JSON.stringify({
      ...familyData,
      primaryContact: familyLabel.replace(/^Família\s*/i, ''),
      email: this.editEmail().trim(),
    }));

    const children = this.readJson<ChildProfile[]>('acolher.children', []);
    const firstChild = children[0];
    const updatedChild: ChildProfile = {
      ...(firstChild ?? {
        id: `child-${Date.now()}`, createdAt: new Date().toISOString(), responsible: '',
        interests: [], sensorySensitivities: [], observations: '',
      }),
      name: this.editChildName().trim() || 'Lucas',
      birthDate: this.editBirthDate(),
      supportLevel: this.editSupportLevel(),
    };
    localStorage.setItem('acolher.children', JSON.stringify(firstChild ? [updatedChild, ...children.slice(1)] : [updatedChild]));
    this.loadProfile();
    this.dialog.set(null);
  }

  protected async logout(): Promise<void> {
    localStorage.removeItem('acolher.user');
    localStorage.removeItem('acolher.access-token');
    await this.router.navigate(['/login']);
  }

  protected closeDialog(): void { this.dialog.set(null); }

  private loadProfile(): void {
    const family = this.readJson<Partial<FamilyProfile> | null>('acolher.family', null);
    const user = this.readJson<Partial<AuthUser> | null>('acolher.user', null);
    const children = this.readJson<ChildProfile[]>('acolher.children', []);
    const child = children[0];

    const contactName = family?.primaryContact?.trim();
    if (contactName) {
      this.familyName.set(/^família/i.test(contactName) ? contactName : `Família ${contactName.split(/\s+/).at(-1)}`);
    } else if (user?.name?.trim()) {
      const surname = user.name.trim().split(/\s+/).at(-1);
      if (surname) this.familyName.set(`Família ${surname}`);
    }
    if (family?.email || user?.email) this.email.set(family?.email ?? user?.email ?? this.email());

    if (child) {
      this.childName.set(child.name);
      this.supportLevel.set(child.supportLevel);
      this.childAge.set(this.formatAge(child.birthDate));
    }
  }

  private getSavedChild(): ChildProfile | null {
    return this.readJson<ChildProfile[]>('acolher.children', [])[0] ?? null;
  }

  private formatAge(birthDate?: string): string {
    if (!birthDate) return '6 anos';
    const birth = new Date(`${birthDate}T12:00:00`);
    if (Number.isNaN(birth.getTime())) return '6 anos';
    const today = new Date();
    let years = today.getFullYear() - birth.getFullYear();
    if (today.getMonth() < birth.getMonth() || (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())) years--;
    if (years < 1) {
      const months = Math.max(0, (today.getFullYear() - birth.getFullYear()) * 12 + today.getMonth() - birth.getMonth());
      return `${months} ${months === 1 ? 'mês' : 'meses'}`;
    }
    return `${years} ${years === 1 ? 'ano' : 'anos'}`;
  }

  private readJson<T>(key: string, fallback: T): T {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) as T : fallback;
    } catch { return fallback; }
  }
}
