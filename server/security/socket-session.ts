import { ServerResponse, type IncomingMessage } from "node:http";
import type { RequestHandler } from "express";

let middleware: RequestHandler[] = [];
export function setSocketSessionMiddleware(handlers: RequestHandler[]) {
  middleware = handlers;
}

/** Reuse HTTP's cookie verification/session store; never accept a message's user ID. */
export async function socketSessionUser(req: IncomingMessage): Promise<any> {
  if (!middleware.length) return undefined;
  const response = new ServerResponse(req);
  for (const handler of middleware) {
    await new Promise<void>((resolve, reject) => {
      handler(req as any, response as any, error => error ? reject(error) : resolve());
    });
  }
  const request = req as any;
  if (!request.isAuthenticated?.()) return undefined;
  return request.user;
}
