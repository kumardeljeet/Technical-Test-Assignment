import type { InfiniteData, QueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/hooks/queryKeys';
import type { Message, PaginatedResponse } from '@/types';

/** Oldest messages first — page 1 is newest batch, later pages are older. */
export function flattenMessagePages(
  pages: PaginatedResponse<Message>[] | undefined,
): Message[] {
  if (!pages?.length) return [];
  return [...pages].reverse().flatMap((page) => page.data);
}

export function appendMessageToCache(queryClient: QueryClient, message: Message): void {
  queryClient.setQueryData<InfiniteData<PaginatedResponse<Message>>>(
    queryKeys.messages(message.conversationId),
    (old) => {
      if (!old?.pages.length) return old;

      const alreadyExists = old.pages.some((page) =>
        page.data.some((item) => item.id === message.id),
      );
      if (alreadyExists) return old;

      const pages = [...old.pages];
      // Page 0 always holds the most recent batch; new messages belong at its end.
      pages[0] = {
        ...pages[0],
        data: [...pages[0].data, message],
      };

      return { ...old, pages };
    },
  );
}
