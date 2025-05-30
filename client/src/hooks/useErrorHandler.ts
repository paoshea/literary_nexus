import { useToast } from "@/hooks/use-toast";
import { useCallback } from "react";

export interface ErrorDetails {
  message: string;
  statusCode?: number;
  context?: string;
}

export function useErrorHandler() {
  const { toast } = useToast();

  const handleError = useCallback((error: unknown, context?: string) => {
    let errorDetails: ErrorDetails = {
      message: "An unexpected error occurred",
      context
    };

    if (error instanceof Error) {
      errorDetails.message = error.message;
    } else if (typeof error === 'string') {
      errorDetails.message = error;
    } else if (error && typeof error === 'object' && 'message' in error) {
      errorDetails.message = (error as any).message;
      errorDetails.statusCode = (error as any).statusCode;
    }

    // Show user-friendly error messages based on status codes
    const getUserFriendlyMessage = (statusCode?: number, message?: string) => {
      switch (statusCode) {
        case 400:
          return "Invalid request. Please check your input and try again.";
        case 401:
          return "You need to log in to access this feature.";
        case 403:
          return "You don't have permission to perform this action.";
        case 404:
          return "The requested resource was not found.";
        case 409:
          return "This action conflicts with existing data.";
        case 413:
          return "The file you're trying to upload is too large.";
        case 429:
          return "Too many requests. Please wait a moment and try again.";
        case 500:
          return "Server error. Please try again later.";
        case 503:
          return "Service temporarily unavailable. Please try again later.";
        default:
          return message || "Something went wrong. Please try again.";
      }
    };

    const userMessage = getUserFriendlyMessage(errorDetails.statusCode, errorDetails.message);

    toast({
      title: "Error",
      description: userMessage,
      variant: "destructive",
    });

    // Log detailed error for debugging
    console.error('Error handled:', {
      ...errorDetails,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href
    });

    return errorDetails;
  }, [toast]);

  const handleApiError = useCallback((error: any, operation?: string) => {
    const context = operation ? `Failed to ${operation}` : undefined;
    
    // Handle network errors
    if (!navigator.onLine) {
      toast({
        title: "Network Error",
        description: "Please check your internet connection and try again.",
        variant: "destructive",
      });
      return;
    }

    // Handle fetch errors
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      toast({
        title: "Connection Error",
        description: "Unable to connect to the server. Please try again.",
        variant: "destructive",
      });
      return;
    }

    return handleError(error, context);
  }, [handleError, toast]);

  const handleValidationError = useCallback((errors: Record<string, string[]>) => {
    const errorMessages = Object.entries(errors)
      .map(([field, messages]) => `${field}: ${messages.join(', ')}`)
      .join('\n');

    toast({
      title: "Validation Error",
      description: errorMessages,
      variant: "destructive",
    });
  }, [toast]);

  return {
    handleError,
    handleApiError,
    handleValidationError
  };
}