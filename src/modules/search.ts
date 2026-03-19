import type {
  ThreadsClient,
  SearchParams,
  SearchResponse,
  PaginationParams,
} from '../types.js';

const SEARCH_FIELDS = 'id,media_product_type,media_type,media_url,permalink,owner,username,text,timestamp,shortcode,thumbnail_url,children,is_quote_post';

export async function searchPosts(
  client: ThreadsClient,
  searchParams: SearchParams,
  pagination?: PaginationParams,
): Promise<SearchResponse> {
  const params: Record<string, string> = {
    q: searchParams.query,
    fields: SEARCH_FIELDS,
  };
  if (searchParams.searchType) params.search_type = searchParams.searchType;
  if (pagination?.limit) params.limit = String(pagination.limit);
  if (pagination?.before) params.before = pagination.before;
  if (pagination?.after) params.after = pagination.after;

  return client.get<SearchResponse>('/keyword_search', params);
}
