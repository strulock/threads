import type { ThreadsClient, ApiErrorResponse } from './types.js';

export class ThreadsApiError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public code?: number,
    public type?: string,
    public fbtraceId?: string,
  ) {
    super(message);
    this.name = 'ThreadsApiError';
  }
}

export class AuthenticationError extends ThreadsApiError {
  constructor(message: string, code?: number, fbtraceId?: string) {
    super(message, 401, code, 'OAuthException', fbtraceId);
    this.name = 'AuthenticationError';
  }
}

export class RateLimitError extends ThreadsApiError {
  constructor(message: string, code?: number, fbtraceId?: string) {
    super(message, 429, code, 'OAuthException', fbtraceId);
    this.name = 'RateLimitError';
  }
}

interface ClientOptions {
  accessToken: string;
  baseUrl: string;
  userId?: string;
}

export function createClient(options: ClientOptions): ThreadsClient {
  const { accessToken, baseUrl } = options;

  async function request<T>(method: string, path: string, params?: Record<string, string>): Promise<T> {
    const fullUrl = baseUrl.replace(/\/+$/, '') + '/' + path.replace(/^\/+/, '');
    const url = new URL(fullUrl);
    url.searchParams.set('access_token', accessToken);

    if (params) {
      for (const [key, value] of Object.entries(params)) {
        url.searchParams.set(key, value);
      }
    }

    const response = await fetch(url.toString(), { method });

    if (!response.ok) {
      let errorData: ApiErrorResponse | undefined;
      try {
        errorData = await response.json() as ApiErrorResponse;
      } catch {
        throw new ThreadsApiError(
          `HTTP ${response.status} error`,
          response.status,
        );
      }

      const { message, type, code, fbtrace_id } = errorData.error;

      if (response.status === 401) {
        throw new AuthenticationError(message, code, fbtrace_id);
      }
      if (response.status === 429) {
        throw new RateLimitError(message, code, fbtrace_id);
      }
      throw new ThreadsApiError(message, response.status, code, type, fbtrace_id);
    }

    return response.json() as Promise<T>;
  }

  return {
    get: <T = unknown>(path: string, params?: Record<string, string>) => request<T>('GET', path, params),
    post: <T = unknown>(path: string, params?: Record<string, string>) => request<T>('POST', path, params),
    delete: <T = unknown>(path: string, params?: Record<string, string>) => request<T>('DELETE', path, params),
  };
}
