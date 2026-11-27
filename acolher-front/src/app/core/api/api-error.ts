import axios from 'axios';
import { ApiError } from '../models/auth.models';

export function getApiError(error: unknown): ApiError | undefined {
  if (axios.isAxiosError<ApiError>(error)) {
    const body = error.response?.data;
    if (body) return body;
  }

  if (!error || typeof error !== 'object' || !('response' in error)) return undefined;
  const response = error.response;
  if (
    !response ||
    typeof response !== 'object' ||
    !('status' in response) ||
    !('data' in response)
  ) {
    return undefined;
  }

  const data = response.data;
  if (!data || typeof data !== 'object') return undefined;
  const body = data as Partial<ApiError>;
  return {
    statusCode: typeof body.statusCode === 'number' ? body.statusCode : Number(response.status),
    code: body.code ?? 'REQUEST_ERROR',
    message: body.message ?? 'Não foi possível concluir a solicitação.',
    fieldErrors: body.fieldErrors,
  };
}
