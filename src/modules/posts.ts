import type {
  ThreadsClient,
  ThreadsPost,
  PostsListResponse,
  CreatePostParams,
  ContainerStatusResponse,
  PublishingLimitResponse,
  IdResponse,
  PaginationParams,
} from '../types.js';

const POST_FIELDS = 'id,media_product_type,media_type,media_url,permalink,owner,username,text,timestamp,shortcode,thumbnail_url,children,is_quote_post';

export async function listPosts(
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

export async function createPost(
  client: ThreadsClient,
  params: CreatePostParams,
): Promise<IdResponse> {
  const containerParams: Record<string, string> = {
    media_type: params.mediaType ?? 'TEXT',
  };

  if (params.text) containerParams.text = params.text;
  if (params.imageUrl) containerParams.image_url = params.imageUrl;
  if (params.videoUrl) containerParams.video_url = params.videoUrl;
  if (params.replyTo) containerParams.reply_to_id = params.replyTo;
  if (params.replyControl) containerParams.reply_control = params.replyControl;
  if (params.linkAttachment) containerParams.link_attachment = params.linkAttachment;
  if (params.children) containerParams.children = params.children.join(',');

  const container = await client.post<IdResponse>(`/${params.userId}/threads`, containerParams);

  return client.post<IdResponse>(`/${params.userId}/threads_publish`, {
    creation_id: container.id,
  });
}

export async function getPost(client: ThreadsClient, postId: string): Promise<ThreadsPost> {
  return client.get<ThreadsPost>(`/${postId}`, { fields: POST_FIELDS });
}

export async function deletePost(client: ThreadsClient, postId: string): Promise<{ success: boolean }> {
  return client.delete<{ success: boolean }>(`/${postId}`);
}

export async function getContainerStatus(client: ThreadsClient, containerId: string): Promise<ContainerStatusResponse> {
  return client.get<ContainerStatusResponse>(`/${containerId}`, {
    fields: 'id,status,error_message',
  });
}

export async function getPublishingLimit(client: ThreadsClient, userId: string): Promise<PublishingLimitResponse> {
  return client.get<PublishingLimitResponse>(`/${userId}/threads_publishing_limit`, {
    fields: 'quota_usage,config',
  });
}
