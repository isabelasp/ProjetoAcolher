import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HotToastService } from '@ngxpert/hot-toast';
import loginTexts from '../../../locale/pt-BR.json';
import { ButtonComponent } from '../../components/button/button.component';
import { HeaderLogin } from '../../components/header-login/header-login';
import { InputComponent } from '../../components/input/input.component';
import { AccountService } from '../../services/account.service';

const passwordsMatchValidator: ValidatorFn = (form: AbstractControl): ValidationErrors | null => {
  const password = form.get('password')?.value;
  const confirmation = form.get('confirmPassword')?.value;
  return !confirmation || password === confirmation ? null : { passwordsMismatch: true };
};

@Component({
  selector: 'app-criar-conta',
  standalone: true,
  imports: [ButtonComponent, HeaderLogin, InputComponent, ReactiveFormsModule, RouterLink],
  templateUrl: './criar-conta.html',
  styleUrl: './criar-conta.css',
})
export class CriarConta {
  private readonly accountService = inject(AccountService);
  private readonly router = inject(Router);
  private readonly toast = inject(HotToastService);

  protected readonly texts = loginTexts;
  protected readonly isSubmitting = signal(false);
  protected readonly accountForm = new FormGroup(
    {
      email: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.email],
      }),
      password: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      confirmPassword: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
    },
    { validators: passwordsMatchValidator },
  );

  protected get emailError(): string {
    const control = this.accountForm.controls.email;
    if (!control.touched && !control.dirty) return '';
    if (control.hasError('required')) return 'Informe seu e-mail.';
    if (control.hasError('email')) return 'Informe um e-mail válido.';
    return '';
  }

  protected get passwordError(): string {
    const control = this.accountForm.controls.password;
    return control.invalid && (control.touched || control.dirty) ? 'Informe sua senha.' : '';
  }

  protected get confirmPasswordError(): string {
    const control = this.accountForm.controls.confirmPassword;
    if (!control.touched && !control.dirty) return '';
    if (control.hasError('required')) return 'Confirme sua senha.';
    return this.accountForm.hasError('passwordsMismatch') ? 'As senhas não coincidem.' : '';
  }

  protected async onSubmit(): Promise<void> {
    if (this.accountForm.invalid || this.isSubmitting()) {
      this.accountForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    const { email } = this.accountForm.getRawValue();
    try {
      await this.accountService.create(email.trim().toLowerCase());
      this.toast.success('Conta criada com sucesso.');
      await this.router.navigate(['/family']);
    } catch (error: unknown) {
      this.toast.error(
        error instanceof Error ? error.message : 'Não foi possível criar sua conta.',
      );
    } finally {
      this.isSubmitting.set(false);
    }
  }
}
