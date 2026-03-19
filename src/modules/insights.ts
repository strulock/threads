import type {
  ThreadsClient,
  PostInsightsResponse,
  UserInsightsResponse,
} from '../types.js';

const DEFAULT_POST_METRICS = ['views', 'likes', 'replies', 'reposts', 'quotes'];
const DEFAULT_USER_METRICS = ['views', 'likes', 'replies', 'reposts', 'quotes', 'followers_count', 'follower_demographics'];

export async function getPostInsights(
  client: ThreadsClient,
  postId: string,
  metrics?: string[],
): Promise<PostInsightsResponse> {
  return client.get<PostInsightsResponse>(`/${postId}/insights`, {
    metric: (metrics ?? DEFAULT_POST_METRICS).join(','),
  });
}

export interface UserInsightsOptions {
  metrics?: string[];
  since?: string;
  until?: string;
}

export async function getUserInsights(
  client: ThreadsClient,
  userId: string,
  options?: UserInsightsOptions,
): Promise<UserInsightsResponse> {
  const params: Record<string, string> = {
    metric: (options?.metrics ?? DEFAULT_USER_METRICS).join(','),
  };
  if (options?.since) params.since = options.since;
  if (options?.until) params.until = options.until;

  return client.get<UserInsightsResponse>(`/${userId}/threads_insights`, params);
}
