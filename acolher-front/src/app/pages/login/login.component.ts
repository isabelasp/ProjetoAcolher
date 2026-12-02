import {
  AfterViewInit,
  Component,
  DestroyRef,
  ElementRef,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { SocialAuthService } from '@abacritt/angularx-social-login';
import { HotToastService } from '@ngxpert/hot-toast';
import { Router, RouterLink } from '@angular/router';
import loginTexts from '../../../locale/pt-BR.json';
import { ButtonComponent } from '../../components/button/button.component';
import { HeaderLogin } from '../../components/header-login/header-login';
import { InputComponent } from '../../components/input/input.component';
import { GOOGLE_CLIENT_ID } from '../../config/google-auth.config';
import { getApiError } from '../../core/api/api-error';
import { AuthService } from '../../services/auth.service';

interface GoogleIdentityButtonOptions {
  type: 'standard';
  size: 'large';
  shape: 'rectangular';
  text: 'continue_with';
  theme: 'outline';
  logo_alignment: 'left';
  width: number;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          renderButton: (element: HTMLElement, options: GoogleIdentityButtonOptions) => void;
        };
      };
    };
  }
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ButtonComponent, HeaderLogin, InputComponent, ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent implements AfterViewInit {
  private readonly authService = inject(SocialAuthService);
  private readonly loginService = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly toast = inject(HotToastService);

  @ViewChild('googleButton', { static: false })
  private googleButton?: ElementRef<HTMLDivElement>;

  protected readonly texts = loginTexts;
  protected readonly googleClientIdConfigured = !!GOOGLE_CLIENT_ID;
  protected readonly isSubmitting = signal(false);
  protected readonly emailError = signal('');
  protected readonly passwordError = signal('');
  protected readonly loginForm = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  protected get emailValidationError(): string {
    const control = this.loginForm.controls.email;
    if (!control.touched && !control.dirty) return '';
    if (control.hasError('required')) return this.texts.form.emailRequired;
    if (control.hasError('email')) return this.texts.form.emailInvalid;
    return '';
  }

  protected get passwordValidationError(): string {
    const control = this.loginForm.controls.password;
    return control.invalid && (control.touched || control.dirty)
      ? this.texts.form.passwordRequired
      : '';
  }

  constructor() {
    this.authService.authState.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((user) => {
      if (user) {
        this.toast.success(
          `${this.texts.form.googleLoginSuccess} ${user.name || user.email || ''}`,
        );
      }
    });

    this.loginForm.controls.email.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.emailError.set(''));
    this.loginForm.controls.password.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.passwordError.set(''));
  }

  ngAfterViewInit(): void {
    if (!this.googleClientIdConfigured) {
      this.toast.error(this.texts.form.googleClientIdMissing);
      return;
    }

    this.authService.initState.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      const googleIdentity = window.google?.accounts.id;
      if (!googleIdentity || !this.googleButton) {
        this.toast.error(this.texts.form.googleButtonLoadError);
        return;
      }

      try {
        const buttonWidth = Math.min(340, this.googleButton.nativeElement.clientWidth || 340);
        googleIdentity.renderButton(this.googleButton.nativeElement, {
          type: 'standard',
          size: 'large',
          shape: 'rectangular',
          text: 'continue_with',
          theme: 'outline',
          logo_alignment: 'left',
          width: buttonWidth,
        });
      } catch (error) {
        console.error('Could not render the Google sign-in button', error);
        this.toast.error(this.texts.form.googleButtonLoadError);
      }
    });
  }

  protected async onSubmit(): Promise<void> {
    this.emailError.set('');
    this.passwordError.set('');

    if (this.loginForm.invalid || this.isSubmitting()) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    try {
      const response = await this.loginService.login(this.loginForm.getRawValue());
      this.toast.success(this.texts.form.loginSuccess);

      localStorage.setItem('acolher.user', JSON.stringify(response.user));
      const destination = response.onboardingStep === 'completed' ? '/home' : '/family';
      await this.router.navigate([destination]);
    } catch (error: unknown) {
      this.handleLoginError(error);
    } finally {
      this.isSubmitting.set(false);
    }
  }

  private handleLoginError(error: unknown): void {
    const apiError = getApiError(error);
    if (apiError?.statusCode === 401) {
      this.toast.error(this.texts.form.loginInvalidCredentials);
      return;
    }

    if (apiError?.fieldErrors) {
      this.emailError.set(apiError.fieldErrors['email'] ?? '');
      this.passwordError.set(apiError.fieldErrors['password'] ?? '');
    }

    this.toast.error(apiError?.message ?? this.texts.form.loginUnexpectedError);
  }
}
