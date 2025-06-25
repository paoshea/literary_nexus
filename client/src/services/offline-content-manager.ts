interface OfflineBook {
  id: string;
  title: string;
  author: string;
  chapters: Array<{
    id: string;
    title: string;
    content: string;
    wordCount: number;
  }>;
  downloadedAt: Date;
  lastReadPosition: {
    chapter: number;
    scrollPosition: number;
  };
  readingProgress: {
    chaptersRead: number[];
    totalTimeSpent: number;
  };
  metadata: {
    genre: string;
    publishedDate: string;
    coverImage?: string;
    description?: string;
  };
}

interface ReadingSession {
  bookId: string;
  chapterIndex: number;
  startTime: Date;
  endTime?: Date;
  scrollPosition: number;
  wordsRead: number;
}

class OfflineContentManager {
  private dbName = 'BookBridge-Offline';
  private dbVersion = 1;
  private db: IDBDatabase | null = null;

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Books store
        if (!db.objectStoreNames.contains('books')) {
          const booksStore = db.createObjectStore('books', { keyPath: 'id' });
          booksStore.createIndex('title', 'title', { unique: false });
          booksStore.createIndex('author', 'author', { unique: false });
          booksStore.createIndex('downloadedAt', 'downloadedAt', { unique: false });
        }

        // Reading sessions store
        if (!db.objectStoreNames.contains('readingSessions')) {
          const sessionsStore = db.createObjectStore('readingSessions', { 
            keyPath: 'id', 
            autoIncrement: true 
          });
          sessionsStore.createIndex('bookId', 'bookId', { unique: false });
          sessionsStore.createIndex('startTime', 'startTime', { unique: false });
        }

        // Reading preferences store
        if (!db.objectStoreNames.contains('readingPreferences')) {
          db.createObjectStore('readingPreferences', { keyPath: 'bookId' });
        }

        // Bookmarks store
        if (!db.objectStoreNames.contains('bookmarks')) {
          const bookmarksStore = db.createObjectStore('bookmarks', { 
            keyPath: 'id', 
            autoIncrement: true 
          });
          bookmarksStore.createIndex('bookId', 'bookId', { unique: false });
          bookmarksStore.createIndex('chapterIndex', 'chapterIndex', { unique: false });
        }

        // Offline Writing Drafts store
        if (!db.objectStoreNames.contains('writingDrafts')) {
          const draftsStore = db.createObjectStore('writingDrafts', { 
            keyPath: 'id', 
            autoIncrement: true 
          });
          draftsStore.createIndex('bookId', 'bookId', { unique: false });
          draftsStore.createIndex('chapterId', 'chapterId', { unique: false });
          draftsStore.createIndex('lastModified', 'lastModified', { unique: false });
          draftsStore.createIndex('syncStatus', 'syncStatus', { unique: false });
        }

        // Writing Sessions store
        if (!db.objectStoreNames.contains('writingSessions')) {
          const sessionsStore = db.createObjectStore('writingSessions', { 
            keyPath: 'id', 
            autoIncrement: true 
          });
          sessionsStore.createIndex('bookId', 'bookId', { unique: false });
          sessionsStore.createIndex('startTime', 'startTime', { unique: false });
          sessionsStore.createIndex('syncStatus', 'syncStatus', { unique: false });
        }

        // Sync Queue store
        if (!db.objectStoreNames.contains('syncQueue')) {
          const syncStore = db.createObjectStore('syncQueue', { 
            keyPath: 'id', 
            autoIncrement: true 
          });
          syncStore.createIndex('action', 'action', { unique: false });
          syncStore.createIndex('timestamp', 'timestamp', { unique: false });
          syncStore.createIndex('priority', 'priority', { unique: false });
        }
      };
    });
  }

  async downloadBook(bookData: any): Promise<void> {
    if (!this.db) await this.init();

    const offlineBook: OfflineBook = {
      id: bookData.id,
      title: bookData.title,
      author: bookData.author || 'Unknown Author',
      chapters: bookData.chapters || [],
      downloadedAt: new Date(),
      lastReadPosition: {
        chapter: 0,
        scrollPosition: 0
      },
      readingProgress: {
        chaptersRead: [],
        totalTimeSpent: 0
      },
      metadata: {
        genre: bookData.genre || 'General',
        publishedDate: bookData.publishedDate || new Date().toISOString(),
        coverImage: bookData.coverImage,
        description: bookData.description
      }
    };

    const transaction = this.db!.transaction(['books'], 'readwrite');
    const store = transaction.objectStore('books');
    
    return new Promise((resolve, reject) => {
      const request = store.put(offlineBook);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getOfflineBooks(): Promise<OfflineBook[]> {
    if (!this.db) await this.init();

    const transaction = this.db!.transaction(['books'], 'readonly');
    const store = transaction.objectStore('books');
    
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getOfflineBook(bookId: string): Promise<OfflineBook | null> {
    if (!this.db) await this.init();

    const transaction = this.db!.transaction(['books'], 'readonly');
    const store = transaction.objectStore('books');
    
    return new Promise((resolve, reject) => {
      const request = store.get(bookId);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  async removeOfflineBook(bookId: string): Promise<void> {
    if (!this.db) await this.init();

    const transaction = this.db!.transaction(['books', 'readingSessions', 'readingPreferences', 'bookmarks'], 'readwrite');
    
    // Remove book
    const booksStore = transaction.objectStore('books');
    booksStore.delete(bookId);

    // Remove associated reading sessions
    const sessionsStore = transaction.objectStore('readingSessions');
    const sessionsIndex = sessionsStore.index('bookId');
    const sessionsCursor = sessionsIndex.openCursor(IDBKeyRange.only(bookId));
    sessionsCursor.onsuccess = (event) => {
      const cursor = (event.target as IDBRequest<IDBCursorWithValue>).result;
      if (cursor) {
        cursor.delete();
        cursor.continue();
      }
    };

    // Remove reading preferences
    const preferencesStore = transaction.objectStore('readingPreferences');
    preferencesStore.delete(bookId);

    // Remove bookmarks
    const bookmarksStore = transaction.objectStore('bookmarks');
    const bookmarksIndex = bookmarksStore.index('bookId');
    const bookmarksCursor = bookmarksIndex.openCursor(IDBKeyRange.only(bookId));
    bookmarksCursor.onsuccess = (event) => {
      const cursor = (event.target as IDBRequest<IDBCursorWithValue>).result;
      if (cursor) {
        cursor.delete();
        cursor.continue();
      }
    };

    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  }

  async updateReadingPosition(bookId: string, chapter: number, scrollPosition: number): Promise<void> {
    if (!this.db) await this.init();

    const transaction = this.db!.transaction(['books'], 'readwrite');
    const store = transaction.objectStore('books');
    
    return new Promise((resolve, reject) => {
      const getRequest = store.get(bookId);
      getRequest.onsuccess = () => {
        const book = getRequest.result;
        if (book) {
          book.lastReadPosition = { chapter, scrollPosition };
          const putRequest = store.put(book);
          putRequest.onsuccess = () => resolve();
          putRequest.onerror = () => reject(putRequest.error);
        } else {
          reject(new Error('Book not found'));
        }
      };
      getRequest.onerror = () => reject(getRequest.error);
    });
  }

  async startReadingSession(bookId: string, chapterIndex: number): Promise<number> {
    if (!this.db) await this.init();

    const session: Omit<ReadingSession, 'id'> = {
      bookId,
      chapterIndex,
      startTime: new Date(),
      scrollPosition: 0,
      wordsRead: 0
    };

    const transaction = this.db!.transaction(['readingSessions'], 'readwrite');
    const store = transaction.objectStore('readingSessions');
    
    return new Promise((resolve, reject) => {
      const request = store.add(session);
      request.onsuccess = () => resolve(request.result as number);
      request.onerror = () => reject(request.error);
    });
  }

  async endReadingSession(sessionId: number, scrollPosition: number, wordsRead: number): Promise<void> {
    if (!this.db) await this.init();

    const transaction = this.db!.transaction(['readingSessions'], 'readwrite');
    const store = transaction.objectStore('readingSessions');
    
    return new Promise((resolve, reject) => {
      const getRequest = store.get(sessionId);
      getRequest.onsuccess = () => {
        const session = getRequest.result;
        if (session) {
          session.endTime = new Date();
          session.scrollPosition = scrollPosition;
          session.wordsRead = wordsRead;
          
          const putRequest = store.put(session);
          putRequest.onsuccess = () => resolve();
          putRequest.onerror = () => reject(putRequest.error);
        } else {
          reject(new Error('Session not found'));
        }
      };
      getRequest.onerror = () => reject(getRequest.error);
    });
  }

  // OFFLINE WRITING METHODS
  
  async saveWritingDraft(bookId: string, chapterId: string, content: string, title?: string): Promise<number> {
    if (!this.db) await this.init();

    const draft = {
      bookId,
      chapterId,
      content,
      title: title || `Chapter ${chapterId}`,
      lastModified: new Date(),
      syncStatus: 'pending',
      wordCount: content.split(/\s+/).filter(word => word.length > 0).length,
      autoSave: true
    };

    const transaction = this.db!.transaction(['writingDrafts'], 'readwrite');
    const store = transaction.objectStore('writingDrafts');
    
    return new Promise((resolve, reject) => {
      const request = store.add(draft);
      request.onsuccess = () => resolve(request.result as number);
      request.onerror = () => reject(request.error);
    });
  }

  async updateWritingDraft(draftId: number, content: string, title?: string): Promise<void> {
    if (!this.db) await this.init();

    const transaction = this.db!.transaction(['writingDrafts'], 'readwrite');
    const store = transaction.objectStore('writingDrafts');
    
    return new Promise((resolve, reject) => {
      const getRequest = store.get(draftId);
      getRequest.onsuccess = () => {
        const draft = getRequest.result;
        if (draft) {
          draft.content = content;
          if (title) draft.title = title;
          draft.lastModified = new Date();
          draft.syncStatus = 'pending';
          draft.wordCount = content.split(/\s+/).filter(word => word.length > 0).length;
          
          const putRequest = store.put(draft);
          putRequest.onsuccess = () => resolve();
          putRequest.onerror = () => reject(putRequest.error);
        } else {
          reject(new Error('Draft not found'));
        }
      };
      getRequest.onerror = () => reject(getRequest.error);
    });
  }

  async getWritingDrafts(bookId?: string): Promise<any[]> {
    if (!this.db) await this.init();

    const transaction = this.db!.transaction(['writingDrafts'], 'readonly');
    const store = transaction.objectStore('writingDrafts');
    
    return new Promise((resolve, reject) => {
      const drafts: any[] = [];
      
      if (bookId) {
        const index = store.index('bookId');
        const request = index.openCursor(IDBKeyRange.only(bookId));
        
        request.onsuccess = (event) => {
          const cursor = (event.target as IDBRequest<IDBCursorWithValue>).result;
          if (cursor) {
            drafts.push(cursor.value);
            cursor.continue();
          } else {
            resolve(drafts);
          }
        };
      } else {
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result);
      }
      
      transaction.onerror = () => reject(transaction.error);
    });
  }

  async startWritingSession(bookId: string, chapterId?: string): Promise<number> {
    if (!this.db) await this.init();

    const session = {
      bookId,
      chapterId: chapterId || 'new-chapter',
      startTime: new Date(),
      wordsWritten: 0,
      charactersTyped: 0,
      syncStatus: 'pending'
    };

    const transaction = this.db!.transaction(['writingSessions'], 'readwrite');
    const store = transaction.objectStore('writingSessions');
    
    return new Promise((resolve, reject) => {
      const request = store.add(session);
      request.onsuccess = () => resolve(request.result as number);
      request.onerror = () => reject(request.error);
    });
  }

  async endWritingSession(sessionId: number, wordsWritten: number, charactersTyped: number): Promise<void> {
    if (!this.db) await this.init();

    const transaction = this.db!.transaction(['writingSessions'], 'readwrite');
    const store = transaction.objectStore('writingSessions');
    
    return new Promise((resolve, reject) => {
      const getRequest = store.get(sessionId);
      getRequest.onsuccess = () => {
        const session = getRequest.result;
        if (session) {
          session.endTime = new Date();
          session.wordsWritten = wordsWritten;
          session.charactersTyped = charactersTyped;
          session.duration = session.endTime.getTime() - session.startTime.getTime();
          
          const putRequest = store.put(session);
          putRequest.onsuccess = () => resolve();
          putRequest.onerror = () => reject(putRequest.error);
        } else {
          reject(new Error('Writing session not found'));
        }
      };
      getRequest.onerror = () => reject(getRequest.error);
    });
  }

  async addToSyncQueue(action: string, data: any, priority: number = 1): Promise<number> {
    if (!this.db) await this.init();

    const syncItem = {
      action,
      data,
      timestamp: new Date(),
      priority,
      retryCount: 0,
      status: 'pending'
    };

    const transaction = this.db!.transaction(['syncQueue'], 'readwrite');
    const store = transaction.objectStore('syncQueue');
    
    return new Promise((resolve, reject) => {
      const request = store.add(syncItem);
      request.onsuccess = () => resolve(request.result as number);
      request.onerror = () => reject(request.error);
    });
  }

  async getSyncQueue(): Promise<any[]> {
    if (!this.db) await this.init();

    const transaction = this.db!.transaction(['syncQueue'], 'readonly');
    const store = transaction.objectStore('syncQueue');
    
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => {
        const items = request.result.sort((a, b) => b.priority - a.priority);
        resolve(items);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async processSyncQueue(): Promise<void> {
    const queue = await this.getSyncQueue();
    
    for (const item of queue) {
      try {
        await this.syncItem(item);
        await this.removeSyncItem(item.id);
      } catch (error) {
        console.error('Sync failed for item:', item.id, error);
        await this.incrementRetryCount(item.id);
      }
    }
  }

  private async syncItem(item: any): Promise<void> {
    switch (item.action) {
      case 'save-draft':
        await fetch('/api/books/chapters/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(item.data)
        });
        break;
      
      case 'save-writing-session':
        await fetch('/api/writing/sessions/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(item.data)
        });
        break;
      
      case 'create-book':
        await fetch('/api/books', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(item.data)
        });
        break;
    }
  }

  private async removeSyncItem(id: number): Promise<void> {
    if (!this.db) await this.init();

    const transaction = this.db!.transaction(['syncQueue'], 'readwrite');
    const store = transaction.objectStore('syncQueue');
    
    return new Promise((resolve, reject) => {
      const request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  private async incrementRetryCount(id: number): Promise<void> {
    if (!this.db) await this.init();

    const transaction = this.db!.transaction(['syncQueue'], 'readwrite');
    const store = transaction.objectStore('syncQueue');
    
    return new Promise((resolve, reject) => {
      const getRequest = store.get(id);
      getRequest.onsuccess = () => {
        const item = getRequest.result;
        if (item) {
          item.retryCount += 1;
          item.lastRetry = new Date();
          
          const putRequest = store.put(item);
          putRequest.onsuccess = () => resolve();
          putRequest.onerror = () => reject(putRequest.error);
        }
      };
      getRequest.onerror = () => reject(getRequest.error);
    });
  }

  async getReadingStatistics(bookId: string): Promise<{
    totalTimeSpent: number;
    sessionsCount: number;
    averageSessionTime: number;
    chaptersRead: number[];
    lastReadDate: Date | null;
  }> {
    if (!this.db) await this.init();

    const transaction = this.db!.transaction(['readingSessions'], 'readonly');
    const store = transaction.objectStore('readingSessions');
    const index = store.index('bookId');
    
    return new Promise((resolve, reject) => {
      const request = index.getAll(bookId);
      request.onsuccess = () => {
        const sessions = request.result as ReadingSession[];
        
        let totalTimeSpent = 0;
        const chaptersRead = new Set<number>();
        let lastReadDate: Date | null = null;

        sessions.forEach(session => {
          if (session.endTime) {
            const timeSpent = session.endTime.getTime() - session.startTime.getTime();
            totalTimeSpent += timeSpent;
            chaptersRead.add(session.chapterIndex);
            
            if (!lastReadDate || session.endTime > lastReadDate) {
              lastReadDate = session.endTime;
            }
          }
        });

        const averageSessionTime = sessions.length > 0 ? totalTimeSpent / sessions.length : 0;

        resolve({
          totalTimeSpent,
          sessionsCount: sessions.length,
          averageSessionTime,
          chaptersRead: Array.from(chaptersRead),
          lastReadDate
        });
      };
      request.onerror = () => reject(request.error);
    });
  }

  async addBookmark(bookId: string, chapterIndex: number, position: number, note?: string): Promise<void> {
    if (!this.db) await this.init();

    const bookmark = {
      bookId,
      chapterIndex,
      position,
      note: note || '',
      createdAt: new Date()
    };

    const transaction = this.db!.transaction(['bookmarks'], 'readwrite');
    const store = transaction.objectStore('bookmarks');
    
    return new Promise((resolve, reject) => {
      const request = store.add(bookmark);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getBookmarks(bookId: string): Promise<Array<{
    id: number;
    chapterIndex: number;
    position: number;
    note: string;
    createdAt: Date;
  }>> {
    if (!this.db) await this.init();

    const transaction = this.db!.transaction(['bookmarks'], 'readonly');
    const store = transaction.objectStore('bookmarks');
    const index = store.index('bookId');
    
    return new Promise((resolve, reject) => {
      const request = index.getAll(bookId);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async removeBookmark(bookmarkId: number): Promise<void> {
    if (!this.db) await this.init();

    const transaction = this.db!.transaction(['bookmarks'], 'readwrite');
    const store = transaction.objectStore('bookmarks');
    
    return new Promise((resolve, reject) => {
      const request = store.delete(bookmarkId);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async saveReadingPreferences(bookId: string, preferences: any): Promise<void> {
    if (!this.db) await this.init();

    const data = {
      bookId,
      preferences,
      updatedAt: new Date()
    };

    const transaction = this.db!.transaction(['readingPreferences'], 'readwrite');
    const store = transaction.objectStore('readingPreferences');
    
    return new Promise((resolve, reject) => {
      const request = store.put(data);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getReadingPreferences(bookId: string): Promise<any | null> {
    if (!this.db) await this.init();

    const transaction = this.db!.transaction(['readingPreferences'], 'readonly');
    const store = transaction.objectStore('readingPreferences');
    
    return new Promise((resolve, reject) => {
      const request = store.get(bookId);
      request.onsuccess = () => {
        const result = request.result;
        resolve(result ? result.preferences : null);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async getStorageUsage(): Promise<{
    booksCount: number;
    totalSize: number;
    oldestDownload: Date | null;
    newestDownload: Date | null;
  }> {
    if (!this.db) await this.init();

    const transaction = this.db!.transaction(['books'], 'readonly');
    const store = transaction.objectStore('books');
    
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => {
        const books = request.result as OfflineBook[];
        
        let totalSize = 0;
        let oldestDownload: Date | null = null;
        let newestDownload: Date | null = null;

        books.forEach(book => {
          // Estimate size based on content length
          const bookSize = JSON.stringify(book).length;
          totalSize += bookSize;

          if (!oldestDownload || book.downloadedAt < oldestDownload) {
            oldestDownload = book.downloadedAt;
          }
          if (!newestDownload || book.downloadedAt > newestDownload) {
            newestDownload = book.downloadedAt;
          }
        });

        resolve({
          booksCount: books.length,
          totalSize,
          oldestDownload,
          newestDownload
        });
      };
      request.onerror = () => reject(request.error);
    });
  }

  async clearAllOfflineContent(): Promise<void> {
    if (!this.db) await this.init();

    const storeNames = ['books', 'readingSessions', 'readingPreferences', 'bookmarks'];
    const transaction = this.db!.transaction(storeNames, 'readwrite');
    
    storeNames.forEach(storeName => {
      const store = transaction.objectStore(storeName);
      store.clear();
    });

    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  }
}

export const offlineContentManager = new OfflineContentManager();