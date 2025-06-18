// Unified error handling patterns for consistent API responses
// This file standardizes error handling across the application

export interface ApiError {
  message: string;
  code?: string;
  field?: string;
  status?: number;
  details?: Record<string, any>;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: ApiError;
  timestamp: string;
}

// Standard error types
export enum ErrorType {
  VALIDATION = 'VALIDATION_ERROR',
  AUTHENTICATION = 'AUTHENTICATION_ERROR',
  AUTHORIZATION = 'AUTHORIZATION_ERROR',
  NOT_FOUND = 'NOT_FOUND',
  CONFLICT = 'CONFLICT',
  RATE_LIMIT = 'RATE_LIMIT_EXCEEDED',
  INTERNAL = 'INTERNAL_SERVER_ERROR',
  NETWORK = 'NETWORK_ERROR',
  TIMEOUT = 'REQUEST_TIMEOUT'
}

// Error handling utility functions
export function createApiError(
  message: string,
  code?: string,
  status?: number,
  field?: string,
  details?: Record<string, any>
): ApiError {
  return {
    message,
    code,
    status,
    field,
    details
  };
}

export function isApiError(error: any): error is ApiError {
  return error && typeof error === 'object' && 'message' in error;
}

export function getErrorMessage(error: unknown): string {
  if (isApiError(error)) {
    return error.message;
  }
  
  if (error instanceof Error) {
    return error.message;
  }
  
  if (typeof error === 'string') {
    return error;
  }
  
  return 'An unexpected error occurred';
}

export function getErrorCode(error: unknown): string | undefined {
  if (isApiError(error)) {
    return error.code;
  }
  
  return undefined;
}

export function getErrorStatus(error: unknown): number | undefined {
  if (isApiError(error)) {
    return error.status;
  }
  
  return undefined;
}

// Standard error response creators
export function createValidationError(field: string, message: string): ApiError {
  return createApiError(message, ErrorType.VALIDATION, 400, field);
}

export function createAuthenticationError(message: string = 'Authentication required'): ApiError {
  return createApiError(message, ErrorType.AUTHENTICATION, 401);
}

export function createAuthorizationError(message: string = 'Insufficient permissions'): ApiError {
  return createApiError(message, ErrorType.AUTHORIZATION, 403);
}

export function createNotFoundError(resource: string): ApiError {
  return createApiError(`${resource} not found`, ErrorType.NOT_FOUND, 404);
}

export function createConflictError(message: string): ApiError {
  return createApiError(message, ErrorType.CONFLICT, 409);
}

export function createRateLimitError(message: string = 'Rate limit exceeded'): ApiError {
  return createApiError(message, ErrorType.RATE_LIMIT, 429);
}

export function createInternalError(message: string = 'Internal server error'): ApiError {
  return createApiError(message, ErrorType.INTERNAL, 500);
}

// Network error handling
export function createNetworkError(originalError?: Error): ApiError {
  return createApiError(
    'Network error occurred. Please check your connection.',
    ErrorType.NETWORK,
    0,
    undefined,
    { originalError: originalError?.message }
  );
}

export function createTimeoutError(): ApiError {
  return createApiError(
    'Request timed out. Please try again.',
    ErrorType.TIMEOUT,
    408
  );
}

// Error handling middleware for React Query
export function handleApiError(error: unknown): ApiError {
  // Handle fetch/network errors
  if (error instanceof TypeError && error.message.includes('fetch')) {
    return createNetworkError(error);
  }
  
  // Handle timeout errors
  if (error instanceof Error && error.message.includes('timeout')) {
    return createTimeoutError();
  }
  
  // Handle HTTP errors from apiRequest
  if (error instanceof Error && error.message.includes(':')) {
    const [statusStr, ...messageParts] = error.message.split(': ');
    const status = parseInt(statusStr);
    const message = messageParts.join(': ');
    
    switch (status) {
      case 400:
        return createApiError(message, ErrorType.VALIDATION, status);
      case 401:
        return createAuthenticationError(message);
      case 403:
        return createAuthorizationError(message);
      case 404:
        return createApiError(message, ErrorType.NOT_FOUND, status);
      case 409:
        return createConflictError(message);
      case 429:
        return createRateLimitError(message);
      case 500:
      default:
        return createInternalError(message);
    }
  }
  
  // Handle unknown errors
  return createInternalError(getErrorMessage(error));
}

// Toast notification helpers
export interface ToastOptions {
  title: string;
  description?: string;
  variant?: 'default' | 'destructive';
  duration?: number;
}

export function createErrorToast(error: unknown): ToastOptions {
  const apiError = handleApiError(error);
  
  return {
    title: "Error",
    description: apiError.message,
    variant: "destructive",
    duration: 5000
  };
}

export function createSuccessToast(message: string, description?: string): ToastOptions {
  return {
    title: message,
    description,
    variant: "default",
    duration: 3000
  };
}

// Form validation error helpers
export function extractFieldErrors(error: unknown): Record<string, string> {
  const apiError = handleApiError(error);
  
  if (apiError.code === ErrorType.VALIDATION && apiError.field) {
    return { [apiError.field]: apiError.message };
  }
  
  if (apiError.details && typeof apiError.details === 'object') {
    const fieldErrors: Record<string, string> = {};
    
    for (const [field, message] of Object.entries(apiError.details)) {
      if (typeof message === 'string') {
        fieldErrors[field] = message;
      }
    }
    
    return fieldErrors;
  }
  
  return {};
}

// Retry logic helpers
export interface RetryOptions {
  maxAttempts: number;
  baseDelay: number;
  maxDelay: number;
  shouldRetry?: (error: unknown) => boolean;
}

export function shouldRetryError(error: unknown): boolean {
  const apiError = handleApiError(error);
  
  // Retry on network errors, timeouts, and 5xx server errors
  return (
    apiError.code === ErrorType.NETWORK ||
    apiError.code === ErrorType.TIMEOUT ||
    (apiError.status !== undefined && apiError.status >= 500)
  );
}

export function getRetryDelay(attempt: number, baseDelay: number = 1000, maxDelay: number = 10000): number {
  const exponentialDelay = baseDelay * Math.pow(2, attempt - 1);
  const jitter = Math.random() * 0.1 * exponentialDelay;
  return Math.min(exponentialDelay + jitter, maxDelay);
}

// Development/debugging helpers
export function logError(error: unknown, context?: string): void {
  if (process.env.NODE_ENV === 'development') {
    console.group(`🔴 Error${context ? ` in ${context}` : ''}`);
    console.error('Original error:', error);
    console.error('Processed error:', handleApiError(error));
    console.groupEnd();
  }
}

export function logApiCall(method: string, url: string, data?: any): void {
  if (process.env.NODE_ENV === 'development') {
    console.group(`🔗 API Call: ${method} ${url}`);
    if (data) {
      console.log('Request data:', data);
    }
    console.groupEnd();
  }
}