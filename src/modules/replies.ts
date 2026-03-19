import type {
  ThreadsClient,
  RepliesResponse,
  CreatePostParams,
  ManageReplyParams,
  IdResponse,
  PaginationParams,
} from '../types.js';

const REPLY_FIELDS = 'id,text,username,permalink,timestamp,media_type,media_url,hide_status,has_replies,root_post,replied_to,is_reply,is_reply_owned_by_me';

export async function getReplies(
  client: ThreadsClient,
  postId: string,
  pagination?: PaginationParams,
  reverse?: boolean,
): Promise<RepliesResponse> {
  const params: Record<string, string> = { fields: REPLY_FIELDS };
  if (pagination?.limit) params.limit = String(pagination.limit);
  if (pagination?.before) params.before = pagination.before;
  if (pagination?.after) params.after = pagination.after;
  if (reverse) params.reverse = 'true';

  return client.get<RepliesResponse>(`/${postId}/replies`, params);
}

export async function createReply(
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

  const container = await client.post<IdResponse>(`/${params.userId}/threads`, containerParams);

  return client.post<IdResponse>(`/${params.userId}/threads_publish`, {
    creation_id: container.id,
  });
}

export async function manageReply(
  client: ThreadsClient,
  params: ManageReplyParams,
): Promise<{ success: boolean }> {
  return client.post<{ success: boolean }>(`/${params.replyId}/manage_reply`, {
    hide: String(params.hide),
  });
}
