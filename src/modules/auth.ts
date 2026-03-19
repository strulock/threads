import type { ThreadsClient, TokenExchangeParams, TokenResponse, RefreshTokenParams } from '../types.js';

export async function exchangeToken(client: ThreadsClient, params: TokenExchangeParams): Promise<TokenResponse> {
  return client.get<TokenResponse>('/oauth/access_token', {
    client_id: params.appId,
    client_secret: params.appSecret,
    code: params.code,
    grant_type: 'authorization_code',
    redirect_uri: params.redirectUri,
  });
}

export async function refreshToken(client: ThreadsClient, params: RefreshTokenParams): Promise<TokenResponse> {
  return client.get<TokenResponse>('/refresh_access_token', {
    grant_type: 'th_refresh_token',
    access_token: params.accessToken,
  });
}
