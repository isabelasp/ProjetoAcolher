import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HotToastService } from '@ngxpert/hot-toast';
import { ButtonComponent } from '../../components/button/button.component';
import { FamilyService } from '../../services/family.service';

@Component({
  selector: 'app-cadastro-familia',
  standalone: true,
  imports: [ButtonComponent, ReactiveFormsModule, RouterLink],
  templateUrl: './cadastro-familia.html',
  styleUrl: './cadastro-familia.css',
})
export class CadastroFamilia {
  private readonly familyService = inject(FamilyService);
  private readonly router = inject(Router);
  private readonly toast = inject(HotToastService);

  protected readonly supportOptions = signal([
    'Fonoaudiologia',
    'Terapia Ocupacional',
    'Psicologia',
  ]);
  protected readonly selectedSupport = signal([
    'Fonoaudiologia',
    'Terapia Ocupacional',
    'Psicologia',
  ]);
  protected readonly isSubmitting = signal(false);
  protected readonly familyForm = new FormGroup({
    primaryContact: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    kinship: new FormControl('Mãe', { nonNullable: true, validators: [Validators.required] }),
    phone: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^\(\d{2}\) \d{4,5}-\d{4}$/)],
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    routineAlerts: new FormControl(true, { nonNullable: true }),
    shareReports: new FormControl(false, { nonNullable: true }),
    soundNotifications: new FormControl(false, { nonNullable: true }),
    observations: new FormControl('', { nonNullable: true }),
  });

  protected toggleSupport(option: string): void {
    this.selectedSupport.update((items) =>
      items.includes(option) ? items.filter((item) => item !== option) : [...items, option],
    );
  }

  protected addSupport(input: HTMLInputElement): void {
    const value = input.value.trim();
    if (value && !this.supportOptions().includes(value)) {
      this.supportOptions.update((items) => [...items, value]);
      this.selectedSupport.update((items) => [...items, value]);
    }
    input.value = '';
  }

  protected formatPhone(event: Event): void {
    const input = event.target as HTMLInputElement;
    const digits = input.value.replace(/\D/g, '').slice(0, 11);
    const areaCode = digits.slice(0, 2);
    const number = digits.slice(2);
    const splitAt = digits.length > 10 ? 5 : 4;
    const formatted =
      number.length > splitAt
        ? `(${areaCode}) ${number.slice(0, splitAt)}-${number.slice(splitAt)}`
        : number
          ? `(${areaCode}) ${number}`
          : areaCode
            ? `(${areaCode}`
            : '';
    input.value = formatted;
    this.familyForm.controls.phone.setValue(formatted);
  }

  protected async onSubmit(): Promise<void> {
    if (this.familyForm.invalid || this.isSubmitting()) {
      this.familyForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    const values = this.familyForm.getRawValue();
    try {
      await this.familyService.register({
        primaryContact: values.primaryContact,
        kinship: values.kinship,
        phone: values.phone,
        email: values.email,
        supportNetwork: this.selectedSupport(),
        communicationPreferences: {
          routineAlerts: values.routineAlerts,
          shareReports: values.shareReports,
          soundNotifications: values.soundNotifications,
        },
        observations: values.observations,
      });
      this.toast.success('Cadastro da família salvo com sucesso.');
      await this.router.navigate(['/children']);
    } catch {
      this.toast.error('Não foi possível salvar o cadastro. Tente novamente.');
    } finally {
      this.isSubmitting.set(false);
    }
  }
}
