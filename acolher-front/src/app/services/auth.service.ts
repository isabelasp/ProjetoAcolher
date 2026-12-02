import { isDevMode, Injectable } from '@angular/core';
import { ApiError, AuthResponse, LoginRequest } from '../core/models/auth.models';
import { apiClient } from '../core/api/api-client';

const mockCredentials: LoginRequest = {
  email: 'maria@example.com',
  password: 'senha-de-exemplo',
};

@Injectable({ providedIn: 'root' })
export class AuthService {
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    if (isDevMode()) return this.mockLogin(credentials);

    const { data } = await apiClient.post<AuthResponse>('/auth/login', credentials);
    return data;
  }

  private async mockLogin(credentials: LoginRequest): Promise<AuthResponse> {
    await new Promise((resolve) => setTimeout(resolve, 400));

    if (
      credentials.email === mockCredentials.email &&
      credentials.password === mockCredentials.password
    ) {
      return {
        user: { id: 'usr-001', name: 'Maria Silva', email: mockCredentials.email },
        accessToken: 'mock-access-token',
        onboardingStep: 'completed',
      };
    }

    const apiError: ApiError =
      credentials.email === mockCredentials.email
        ? {
            statusCode: 401,
            code: 'INVALID_CREDENTIALS',
            message: 'E-mail ou senha incorretos.',
          }
        : {
            statusCode: 404,
            code: 'USER_NOT_FOUND',
            message: 'Não encontramos uma conta com esse e-mail.',
          };
    const error = new Error(apiError.message);
    Object.assign(error, { response: { status: apiError.statusCode, data: apiError } });
    throw error;
  }
}
