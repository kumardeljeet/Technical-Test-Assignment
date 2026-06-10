import { useInfiniteQuery } from '@tanstack/react-query';
import { messagesApi } from '@/api/messages.api';
import { queryKeys } from './queryKeys';

const PAGE_SIZE = 20;

export function useMessages(conversationId: string | null) {
  return useInfiniteQuery({
    queryKey: queryKeys.messages(conversationId ?? ''),
    queryFn: async ({ pageParam }) => {
      const { data } = await messagesApi.getMessages(conversationId!, pageParam, PAGE_SIZE);
      return data;
    },
    initialPageParam: 1,
    // Page 1 = latest messages; page 2+ = older history loaded when scrolling up.
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.page + 1 : undefined),
    enabled: !!conversationId,
    staleTime: 30_000,
  });
}
