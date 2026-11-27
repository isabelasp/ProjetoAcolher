export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export type OnboardingStep = 'family' | 'child' | 'completed';

export interface AuthResponse {
  user: AuthUser;
  accessToken: string;
  onboardingStep: OnboardingStep;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface ApiError {
  statusCode: number;
  code: string;
  message: string;
  fieldErrors?: Record<string, string>;
}
