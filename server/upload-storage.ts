import { Client } from "@replit/object-storage";
import { createHash, randomUUID } from "node:crypto";
import { extname } from "node:path";
import { unlink } from "node:fs/promises";

// No disk fallback: an upload is successful only after durable storage accepts it.
// Owner-derived keys avoid a new SQL table and prevent cross-user retrieval.
export class UploadStorage {
  constructor(private client = new Client(), private environment = process.env.NODE_ENV === "production" ? "production" : "development") {}

  key(userId: string, filename: string) {
    if (!userId || !/^[a-f0-9-]{36}\.[a-z0-9]{1,10}$/.test(filename)) throw new Error("Invalid upload key");
    const owner = createHash("sha256").update(userId).digest("hex");
    return `user-uploads/${this.environment}/${owner}/${filename}`;
  }

  async save(userId: string, file: Express.Multer.File) {
    const filename = `${randomUUID()}${extname(file.originalname).toLowerCase()}`;
    try {
      const result = await this.client.uploadFromFilename(this.key(userId, filename), file.path);
      if (!result.ok) throw new Error("Durable upload failed");
      return { filename, url: `/api/uploads/${filename}` };
    } finally {
      await unlink(file.path).catch(() => {});
    }
  }

  async read(userId: string, filename: string): Promise<Buffer | null> {
    const key = this.key(userId, filename);
    const exists = await this.client.exists(key);
    if (!exists.ok) throw new Error("Upload storage unavailable");
    if (!exists.value) return null;
    const result = await this.client.downloadAsBytes(key);
    if (!result.ok) throw new Error("Upload storage unavailable");
    return result.value[0];
  }

  async saveText(userId: string, filename: string, text: string) {
    const result = await this.client.uploadFromText(this.key(userId, filename), text);
    if (!result.ok) throw new Error("Durable manuscript storage unavailable");
  }

  async remove(userId: string, filename: string) {
    const result = await this.client.delete(this.key(userId, filename));
    if (!result.ok) throw new Error("Upload cleanup failed");
  }
}

export const uploadStorage = new UploadStorage();
