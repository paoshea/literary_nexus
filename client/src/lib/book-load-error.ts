export function bookLoadError(error: unknown) {
  const status = (error as { status?: number } | null)?.status;
  if (status === 404) return {
    title: "Book not found",
    message: "This book does not exist, or you do not have access to it.",
  };
  if (status === 401 || status === 403) return {
    title: "Unable to access this book",
    message: "Check that you are signed in with the account that owns this book, then retry.",
  };
  return {
    title: "Unable to load book",
    message: "The book could not be loaded. This does not mean it was deleted or failed to save. Check your connection and retry.",
  };
}
