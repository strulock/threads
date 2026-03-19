import type {
  ThreadsClient,
  IdResponse,
  ContainerStatusResponse,
} from '../types.js';

interface ImageContainerParams {
  userId: string;
  imageUrl: string;
  text?: string;
  isCarouselItem?: boolean;
}

interface VideoContainerParams {
  userId: string;
  videoUrl: string;
  text?: string;
  isCarouselItem?: boolean;
}

interface CarouselContainerParams {
  userId: string;
  children: string[];
  text?: string;
}

interface WaitOptions {
  pollInterval?: number;
  timeout?: number;
}

export async function createImageContainer(
  client: ThreadsClient,
  params: ImageContainerParams,
): Promise<IdResponse> {
  const reqParams: Record<string, string> = {
    media_type: 'IMAGE',
    image_url: params.imageUrl,
  };
  if (params.text) reqParams.text = params.text;
  if (params.isCarouselItem) reqParams.is_carousel_item = 'true';

  return client.post<IdResponse>(`/${params.userId}/threads`, reqParams);
}

export async function createVideoContainer(
  client: ThreadsClient,
  params: VideoContainerParams,
): Promise<IdResponse> {
  const reqParams: Record<string, string> = {
    media_type: 'VIDEO',
    video_url: params.videoUrl,
  };
  if (params.text) reqParams.text = params.text;
  if (params.isCarouselItem) reqParams.is_carousel_item = 'true';

  return client.post<IdResponse>(`/${params.userId}/threads`, reqParams);
}

export async function createCarouselContainer(
  client: ThreadsClient,
  params: CarouselContainerParams,
): Promise<IdResponse> {
  const reqParams: Record<string, string> = {
    media_type: 'CAROUSEL',
    children: params.children.join(','),
  };
  if (params.text) reqParams.text = params.text;

  return client.post<IdResponse>(`/${params.userId}/threads`, reqParams);
}

export async function publishContainer(
  client: ThreadsClient,
  userId: string,
  containerId: string,
): Promise<IdResponse> {
  return client.post<IdResponse>(`/${userId}/threads_publish`, {
    creation_id: containerId,
  });
}

export async function waitForContainer(
  client: ThreadsClient,
  containerId: string,
  options?: WaitOptions,
): Promise<ContainerStatusResponse> {
  const pollInterval = options?.pollInterval ?? 2000;
  const timeout = options?.timeout ?? 60000;
  const startTime = Date.now();

  while (true) {
    const status = await client.get<ContainerStatusResponse>(`/${containerId}`, {
      fields: 'id,status,error_message',
    });

    if (status.status === 'FINISHED' || status.status === 'PUBLISHED') {
      return status;
    }

    if (status.status === 'ERROR') {
      throw new Error(status.error_message ?? 'Container processing failed');
    }

    if (status.status === 'EXPIRED') {
      throw new Error('Container has expired');
    }

    if (Date.now() - startTime >= timeout) {
      throw new Error('Waiting for container timed out');
    }

    await new Promise(resolve => setTimeout(resolve, pollInterval));
  }
}
