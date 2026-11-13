import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { BookInstructionPreference, BookInstructionSave } from "@shared/book-instructions";
import { apiRequest } from "@/lib/queryClient";

export const bookInstructionsKey = (bookId: number) => [`/api/books/${bookId}/instructions`];

export function useBookInstructions(bookId: number) {
  return useQuery<BookInstructionPreference>({
    queryKey: bookInstructionsKey(bookId),
    queryFn: async () => (await apiRequest("GET", `/api/books/${bookId}/instructions`)).json(),
    retry: false,
  });
}

export function useSaveBookInstructions(bookId: number) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (value: BookInstructionSave): Promise<BookInstructionPreference> =>
      (await apiRequest("PUT", `/api/books/${bookId}/instructions`, value)).json(),
    retry: false,
    onSuccess: (saved) => client.setQueryData(bookInstructionsKey(bookId), saved),
  });
}

export function isBookInstructionConflict(error: unknown): boolean {
  // apiRequest includes the HTTP status in its Error message.
  return error instanceof Error && /^409:/.test(error.message);
}

export function useBookInstructionProjects() {
  return useQuery<Array<{ id: number; title: string }>>({
    queryKey: ["/api/book-instruction-projects"],
    queryFn: async () => (await apiRequest("GET", "/api/book-instruction-projects")).json(),
    staleTime: 0,
    retry: false,
  });
}
