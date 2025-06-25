import { useState, useEffect, useRef, useCallback } from 'react';
import { offlineContentManager } from '../services/offline-content-manager';

interface OfflineWritingState {
  isOffline: boolean;
  autoSaveEnabled: boolean;
  lastSaved: Date | null;
  syncStatus: 'synced' | 'pending' | 'syncing' | 'error';
  pendingChanges: number;
}

export function useOfflineWriting(bookId: string, chapterId: string, initialContent: string = '') {
  const [content, setContent] = useState(initialContent);
  const [state, setState] = useState<OfflineWritingState>({
    isOffline: !navigator.onLine,
    autoSaveEnabled: true,
    lastSaved: null,
    syncStatus: 'synced',
    pendingChanges: 0
  });

  const writingSessionId = useRef<number | null>(null);
  const autoSaveTimer = useRef<NodeJS.Timeout | null>(null);
  const wordsWritten = useRef(0);
  const lastContentLength = useRef(initialContent.length);

  // Monitor online/offline status
  useEffect(() => {
    const handleOnline = async () => {
      setState(prev => ({ ...prev, isOffline: false }));
      
      // Start sync process when coming back online
      if (state.pendingChanges > 0) {
        await syncPendingChanges();
      }
    };

    const handleOffline = () => {
      setState(prev => ({ 
        ...prev, 
        isOffline: true,
        syncStatus: prev.pendingChanges > 0 ? 'pending' : 'synced'
      }));
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [state.pendingChanges]);

  // Start writing session
  useEffect(() => {
    const startSession = async () => {
      try {
        const sessionId = await offlineContentManager.startWritingSession(bookId, chapterId);
        writingSessionId.current = sessionId;
      } catch (error) {
        console.error('Failed to start writing session:', error);
      }
    };

    startSession();

    // End session on unmount
    return () => {
      if (writingSessionId.current) {
        endWritingSession();
      }
    };
  }, [bookId, chapterId]);

  // Auto-save functionality
  const scheduleAutoSave = useCallback(() => {
    if (autoSaveTimer.current) {
      clearTimeout(autoSaveTimer.current);
    }

    autoSaveTimer.current = setTimeout(async () => {
      await saveToLocal();
    }, 2000); // Auto-save after 2 seconds of inactivity
  }, [content]);

  const saveToLocal = useCallback(async () => {
    try {
      // Save draft to IndexedDB
      await offlineContentManager.saveWritingDraft(bookId, chapterId, content);
      
      // Add to sync queue if offline
      if (state.isOffline) {
        await offlineContentManager.addToSyncQueue('save-draft', {
          bookId,
          chapterId,
          content,
          timestamp: new Date()
        }, 1);
        
        setState(prev => ({ 
          ...prev, 
          pendingChanges: prev.pendingChanges + 1,
          lastSaved: new Date(),
          syncStatus: 'pending'
        }));
      } else {
        // Try to sync immediately if online
        await syncToCloud();
      }
    } catch (error) {
      console.error('Failed to save locally:', error);
      setState(prev => ({ ...prev, syncStatus: 'error' }));
    }
  }, [bookId, chapterId, content, state.isOffline]);

  const syncToCloud = useCallback(async () => {
    if (state.isOffline) return;

    try {
      setState(prev => ({ ...prev, syncStatus: 'syncing' }));

      const response = await fetch('/api/books/chapters/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookId,
          chapterId,
          content,
          timestamp: new Date()
        })
      });

      if (response.ok) {
        setState(prev => ({ 
          ...prev, 
          syncStatus: 'synced',
          lastSaved: new Date(),
          pendingChanges: 0
        }));
      } else {
        throw new Error('Sync failed');
      }
    } catch (error) {
      console.error('Cloud sync failed:', error);
      setState(prev => ({ ...prev, syncStatus: 'error' }));
    }
  }, [bookId, chapterId, content, state.isOffline]);

  const syncPendingChanges = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, syncStatus: 'syncing' }));
      await offlineContentManager.processSyncQueue();
      setState(prev => ({ 
        ...prev, 
        syncStatus: 'synced',
        pendingChanges: 0
      }));
    } catch (error) {
      console.error('Failed to sync pending changes:', error);
      setState(prev => ({ ...prev, syncStatus: 'error' }));
    }
  }, []);

  const updateContent = useCallback((newContent: string) => {
    setContent(newContent);
    
    // Track writing progress
    const currentLength = newContent.length;
    if (currentLength > lastContentLength.current) {
      wordsWritten.current += newContent.split(/\s+/).length - content.split(/\s+/).length;
    }
    lastContentLength.current = currentLength;

    // Schedule auto-save
    if (state.autoSaveEnabled) {
      scheduleAutoSave();
    }
  }, [content, state.autoSaveEnabled, scheduleAutoSave]);

  const endWritingSession = useCallback(async () => {
    if (writingSessionId.current) {
      try {
        await offlineContentManager.endWritingSession(
          writingSessionId.current,
          wordsWritten.current,
          content.length
        );
      } catch (error) {
        console.error('Failed to end writing session:', error);
      }
    }
  }, [content.length]);

  const manualSave = useCallback(async () => {
    await saveToLocal();
  }, [saveToLocal]);

  const toggleAutoSave = useCallback(() => {
    setState(prev => ({
      ...prev,
      autoSaveEnabled: !prev.autoSaveEnabled
    }));
  }, []);

  // Load existing draft on mount
  useEffect(() => {
    const loadDraft = async () => {
      try {
        const drafts = await offlineContentManager.getWritingDrafts(bookId);
        const draft = drafts.find(d => d.chapterId === chapterId);
        
        if (draft && draft.content !== initialContent) {
          setContent(draft.content);
          setState(prev => ({ 
            ...prev, 
            lastSaved: new Date(draft.lastModified),
            syncStatus: draft.syncStatus === 'pending' ? 'pending' : 'synced',
            pendingChanges: draft.syncStatus === 'pending' ? 1 : 0
          }));
        }
      } catch (error) {
        console.error('Failed to load draft:', error);
      }
    };

    loadDraft();
  }, [bookId, chapterId, initialContent]);

  return {
    content,
    updateContent,
    state,
    actions: {
      manualSave,
      toggleAutoSave,
      syncPendingChanges,
      endWritingSession
    }
  };
}