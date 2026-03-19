// --- Config ---
export interface ThreadsConfig {
  accessToken: string;
  userId: string;
  appId?: string;
  appSecret?: string;
  baseUrl: string;
}

// --- HTTP Client ---
export interface ThreadsClient {
  get<T = unknown>(path: string, params?: Record<string, string>): Promise<T>;
  post<T = unknown>(path: string, params?: Record<string, string>): Promise<T>;
  delete<T = unknown>(path: string, params?: Record<string, string>): Promise<T>;
}

export interface ApiErrorResponse {
  error: {
    message: string;
    type: string;
    code: number;
    fbtrace_id?: string;
  };
}

// --- Auth ---
export interface TokenExchangeParams {
  appId: string;
  appSecret: string;
  code: string;
  redirectUri: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in?: number;
}

export interface RefreshTokenParams {
  accessToken: string;
}

// --- Posts ---
export interface ThreadsPost {
  id: string;
  media_product_type?: string;
  media_type?: string;
  media_url?: string;
  permalink?: string;
  owner?: { id: string };
  username?: string;
  text?: string;
  timestamp?: string;
  shortcode?: string;
  thumbnail_url?: string;
  children?: { data: { id: string }[] };
  is_quote_post?: boolean;
}

export interface PostsListResponse {
  data: ThreadsPost[];
  paging?: PagingInfo;
}

export interface CreatePostParams {
  userId: string;
  text?: string;
  mediaType?: 'TEXT' | 'IMAGE' | 'VIDEO' | 'CAROUSEL';
  imageUrl?: string;
  videoUrl?: string;
  replyTo?: string;
  replyControl?: 'everyone' | 'accounts_you_follow' | 'mentioned_only';
  linkAttachment?: string;
  children?: string[];
}

export interface ContainerStatusResponse {
  id: string;
  status: 'EXPIRED' | 'ERROR' | 'FINISHED' | 'IN_PROGRESS' | 'PUBLISHED';
  error_message?: string;
}

export interface PublishingLimitResponse {
  data: {
    quota_usage: number;
    config: {
      quota_total: number;
      quota_duration: number;
    };
  }[];
}

// --- Replies ---
export interface Reply {
  id: string;
  text?: string;
  username?: string;
  permalink?: string;
  timestamp?: string;
  media_type?: string;
  media_url?: string;
  hide_status?: 'NOT_HUSHED' | 'UNHUSHED' | 'HIDDEN' | 'COVERED' | 'BLOCKED' | 'RESTRICTED';
  has_replies?: boolean;
  root_post?: { id: string };
  replied_to?: { id: string };
  is_reply?: boolean;
  is_reply_owned_by_me?: boolean;
}

export interface RepliesResponse {
  data: Reply[];
  paging?: PagingInfo;
}

export interface ManageReplyParams {
  replyId: string;
  hide: boolean;
}

// --- Profile ---
export interface ThreadsProfile {
  id: string;
  username?: string;
  name?: string;
  threads_profile_picture_url?: string;
  threads_biography?: string;
  is_verified?: boolean;
}

// --- Insights ---
export interface PostInsight {
  name: string;
  period: string;
  values: { value: number }[];
  title: string;
  description: string;
  id: string;
}

export interface PostInsightsResponse {
  data: PostInsight[];
}

export interface UserInsight {
  name: string;
  period: string;
  total_value?: { value: number };
  values?: { value: number; end_time: string }[];
  title: string;
  description: string;
  id: string;
}

export interface UserInsightsResponse {
  data: UserInsight[];
}

// --- Search ---
export interface SearchParams {
  query: string;
  searchType?: 'TOP' | 'RECENT';
}

export interface SearchResponse {
  data: ThreadsPost[];
  paging?: PagingInfo;
}

// --- Media ---
export interface MediaContainerParams {
  userId: string;
  mediaType: 'IMAGE' | 'VIDEO' | 'CAROUSEL';
  imageUrl?: string;
  videoUrl?: string;
  text?: string;
  children?: string[];
  isCarouselItem?: boolean;
}

// --- Shared ---
export interface PagingInfo {
  cursors?: {
    before?: string;
    after?: string;
  };
  next?: string;
  previous?: string;
}

export interface PaginationParams {
  limit?: number;
  before?: string;
  after?: string;
}

export interface IdResponse {
  id: string;
}
