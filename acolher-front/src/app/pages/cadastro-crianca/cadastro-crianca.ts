import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HotToastService } from '@ngxpert/hot-toast';
import { ButtonComponent } from '../../components/button/button.component';
import { ChildService } from '../../services/child.service';
@Component({
  selector: 'app-cadastro-crianca',
  standalone: true,
  imports: [ButtonComponent, ReactiveFormsModule, RouterLink],
  templateUrl: './cadastro-crianca.html',
  styleUrl: './cadastro-crianca.css',
})
export class CadastroCrianca {
  private readonly childService = inject(ChildService);
  private readonly toast = inject(HotToastService);
  private readonly router = inject(Router);
  protected readonly interests = signal(['Dinossauros', 'Trens', 'Espaço']);
  protected readonly selectedInterests = signal<string[]>(['Dinossauros', 'Trens', 'Espaço']);
  protected readonly sensoryOptions = ['Sons altos', 'Luzes fortes', 'Texturas úmidas'];
  protected readonly selectedSensitivities = signal<string[]>(['Sons altos']);
  protected readonly isSubmitting = signal(false);
  protected readonly childForm = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    birthDate: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    responsible: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    supportLevel: new FormControl('Nível 1', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    observations: new FormControl('', { nonNullable: true }),
  });
  
  protected toggleInterest(value: string): void {
    this.selectedInterests.update((items) =>
      items.includes(value) ? items.filter((item) => item !== value) : [...items, value],
    );
  }
  protected toggleSensitivity(value: string): void {
    this.selectedSensitivities.update((items) =>
      items.includes(value) ? items.filter((item) => item !== value) : [...items, value],
    );
  }
  protected addInterest(input: HTMLInputElement): void {
    const value = input.value.trim();
    if (value && !this.interests().includes(value)) {
      this.interests.update((items) => [...items, value]);
      this.selectedInterests.update((items) => [...items, value]);
    }
    input.value = '';
  }
  protected async onSubmit(): Promise<void> {
    if (this.childForm.invalid || this.isSubmitting()) {
      this.childForm.markAllAsTouched();
      return;
    }
    this.isSubmitting.set(true);
    try {
      await this.childService.register({
        ...this.childForm.getRawValue(),
        interests: this.selectedInterests(),
        sensorySensitivities: this.selectedSensitivities(),
      });
      this.toast.success('Cadastro salvo com sucesso.');
      this.childForm.reset({
        name: '',
        birthDate: '',
        responsible: '',
        supportLevel: 'Nível 1',
        observations: '',
      });
      this.selectedInterests.set([]);
      this.selectedSensitivities.set([]);
      await this.router.navigate(['/home']);
    } catch {
      this.toast.error('Não foi possível salvar o cadastro. Tente novamente.');
    } finally {
      this.isSubmitting.set(false);
    }
  }
}
