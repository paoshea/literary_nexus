import type { IncomingMessage, Server } from "node:http";
import type { Duplex } from "node:stream";
import type { WebSocketServer } from "ws";
import { socketSessionUser } from "./security/socket-session";

export const VITE_HMR_PATH = "/__vite_hmr";
type Upgrade = (req: IncomingMessage, socket: Duplex, head: Buffer) => void;
const dispatchers = new WeakMap<Server, ReturnType<typeof createDispatcher>>();

function reject(socket: Duplex, code: number, reason: string) {
  socket.end(`HTTP/1.1 ${code} ${reason}\r\nConnection: close\r\nContent-Length: 0\r\n\r\n`);
}

function createDispatcher(server: Server) {
  const routes = new Map<string, WebSocketServer>();
  let vite: Upgrade | undefined;
  server.on("upgrade", async (request, socket, head) => {
    socket.on("error", () => socket.destroy());
    let pathname: string;
    try {
      pathname = new URL(request.url || "/", "http://websocket.internal").pathname;
    } catch {
      reject(socket, 400, "Bad Request");
      return;
    }
    // Only Vite's exact path and protocol are exempt from application auth.
    if (process.env.NODE_ENV === "development" && vite &&
        pathname === VITE_HMR_PATH && request.headers["sec-websocket-protocol"] === "vite-hmr") {
      vite(request, socket, head);
      return;
    }
    const target = routes.get(pathname);
    if (!target) {
      reject(socket, 404, "Not Found");
      return;
    }
    const timer = setTimeout(() => reject(socket, 503, "Service Unavailable"), 8000);
    try {
      const user = await socketSessionUser(request);
      if (socket.destroyed || socket.writableEnded) return;
      const userId = user?.id ?? user?.claims?.sub;
      if (!userId) {
        reject(socket, 401, "Unauthorized");
        return;
      }
      Object.assign(request, { verifiedUserId: userId, verifiedUser: user });
      target.handleUpgrade(request, socket, head, ws => target.emit("connection", ws, request));
    } catch {
      if (!socket.destroyed && !socket.writableEnded) reject(socket, 401, "Unauthorized");
    } finally {
      clearTimeout(timer);
    }
  });
  return {
    register(path: string, target: WebSocketServer) {
      if (routes.has(path)) throw new Error(`Duplicate WebSocket path: ${path}`);
      routes.set(path, target);
    },
    setVite(handler: Upgrade) { vite = handler; },
  };
}

function dispatcher(server: Server) {
  let instance = dispatchers.get(server);
  if (!instance) {
    instance = createDispatcher(server);
    dispatchers.set(server, instance);
  }
  return instance;
}

export function registerWebSocket(server: Server, path: string, target: WebSocketServer) {
  dispatcher(server).register(path, target);
}

/** Vite owns its handshake/token validation, but not a competing HTTP listener. */
export function adoptViteUpgrade(server: Server, handlers: Function[]) {
  if (process.env.NODE_ENV !== "development") throw new Error("Vite HMR is development-only");
  if (handlers.length !== 1) throw new Error("Expected exactly one Vite upgrade handler");
  const handler = handlers[0] as Upgrade;
  server.removeListener("upgrade", handler);
  dispatcher(server).setVite((...args) => handler.call(server, ...args));
}
