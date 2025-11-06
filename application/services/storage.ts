// services/storage.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Note, CreateNoteRequest, UpdateNoteRequest } from '../types';
import { authService } from './auth';
import { notesService } from './notesService';

const NOTES_KEY = '@notes';

export const storageService = {
  // ✅ Fetch all locally stored notes
  getAllNotes: async (): Promise<Note[]> => {
    try {
      const notesJson = await AsyncStorage.getItem(NOTES_KEY);
      return notesJson ? JSON.parse(notesJson) : [];
    } catch (error) {
      console.error('Error getting notes:', error);
      return [];
    }
  },

  // ✅ Fetch one note by ID
  getNote: async (id: string): Promise<Note | null> => {
    const notes = await storageService.getAllNotes();
    return notes.find(note => note.id.toString() === id) || null;
  },

  // ✅ Create new note (local + backend)
  createNote: async (noteData: CreateNoteRequest): Promise<Note> => {
    try {
      const notes = await storageService.getAllNotes();
      const userData = await authService.getUser();
      if (!userData?.id) throw Error('Please login first');

      // Create note locally
      const newNote: Note = {
        id: Date.now().toString(),
        userId: userData.id,
        title: noteData.title,
        content: noteData.content,
        isPinned: false,
        color: noteData.color || '#ffffff',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // Save locally
      
      // Try syncing with backend
      try {
          const apiNote = await notesService.createNote(noteData);
          await AsyncStorage.setItem(NOTES_KEY, JSON.stringify([...notes, {...newNote, id: apiNote.id}]));
        
        console.log('Note synced with server:', apiNote);
      } catch (err) {
        console.warn('Offline: note saved locally only');
      }

      return newNote;
    } catch (error) {
      console.error('Error creating note:', error);
      throw error;
    }
  },

  // ✅ Update note
  updateNote: async (id: string, noteData: UpdateNoteRequest): Promise<boolean> => {
    try {
      const notes = await storageService.getAllNotes();
      const noteIndex = notes.findIndex(note => note.id === id);
      if (noteIndex === -1) return false;

      const updatedNote = {
        ...notes[noteIndex],
        ...noteData,
        updatedAt: new Date().toISOString(),
      };
      notes[noteIndex] = updatedNote;

      
      try {
          await notesService.updateNote(id, noteData);
          await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(notes));
      } catch {
        console.warn('Offline: note updated locally');
      }

      return true;
    } catch (error) {
      console.error('Error updating note:', error);
      throw error;
    }
  },

  // ✅ Delete note
  deleteNote: async (id: string): Promise<boolean> => {
    try {
      const notes = await storageService.getAllNotes();
      const filtered = notes.filter(note => note.id !== id);
      await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(filtered));

      try {
        console.log('Deleting note from server:', id);
        await notesService.deleteNote(id);
      } catch {
        console.warn('Offline: note deleted locally');
      }

      return true;
    } catch (error) {
      console.error('Error deleting note:', error);
      throw error;
    }
  },

  // ✅ Toggle pin
  togglePin: async (id: string): Promise<boolean> => {
    try {
        console.log('Toggling pin for note:', id);
      const notes = await storageService.getAllNotes();
      const index = notes.findIndex(note => note.id === id);
      if (index === -1) return false;
      notes[index].isPinned = !notes[index].isPinned;
      notes[index].updatedAt = new Date().toISOString();
      try {
          await notesService.togglePin(id);

          await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(notes));
      } catch {
        console.warn('Offline: pin status changed locally');
      }

      return true;
    } catch (error) {
      console.error('Error toggling pin:', error);
      throw error;
    }
  },

  // ✅ Sync local notes with server (optional)
  syncNotesWithServer: async () => {
    try {
      const serverNotes = await notesService.getAllNotes();
      await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(serverNotes));
      console.log('Notes synced with backend');
    } catch (error) {
      console.warn('Failed to sync notes:', error);
    }
  },
};
