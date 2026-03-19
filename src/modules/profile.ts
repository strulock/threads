import type {
  ThreadsClient,
  ThreadsProfile,
  PostsListResponse,
  PaginationParams,
} from '../types.js';

const PROFILE_FIELDS = 'id,username,name,threads_profile_picture_url,threads_biography,is_verified';
const POST_FIELDS = 'id,media_product_type,media_type,media_url,permalink,owner,username,text,timestamp,shortcode,thumbnail_url,children,is_quote_post';

export async function getProfile(client: ThreadsClient, userId: string): Promise<ThreadsProfile> {
  return client.get<ThreadsProfile>(`/${userId}`, {
    fields: PROFILE_FIELDS,
  });
}

export async function lookupProfile(client: ThreadsClient, username: string): Promise<ThreadsProfile> {
  return client.get<ThreadsProfile>('/profile_lookup', {
    username,
    fields: PROFILE_FIELDS,
  });
}

export async function getProfilePosts(
  client: ThreadsClient,
  userId: string,
  pagination?: PaginationParams,
): Promise<PostsListResponse> {
  const params: Record<string, string> = { fields: POST_FIELDS };
  if (pagination?.limit) params.limit = String(pagination.limit);
  if (pagination?.before) params.before = pagination.before;
  if (pagination?.after) params.after = pagination.after;

  return client.get<PostsListResponse>(`/${userId}/threads`, params);
}
