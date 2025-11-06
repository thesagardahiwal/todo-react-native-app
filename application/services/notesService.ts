import { Note, CreateNoteRequest, UpdateNoteRequest } from '../types';
import { notesAPI } from './api';

export const notesService = {
  /**
   * Get all notes (optionally filter by search)
   */
  getAllNotes: async (search: string = ''): Promise<Note[]> => {
    try {
      const response = await notesAPI.getAllNotes(search);
      return response.data;
    } catch (error) {
      console.error('Error fetching notes:', error);
      throw error;
    }
  },

  /**
   * Get a single note by ID
   */
  getNoteById: async (id: string): Promise<Note> => {
    try {
      const response = await notesAPI.getNote(id);
      return response.data;
    } catch (error) {
      console.error('Error fetching note:', error);
      throw error;
    }
  },

  /**
   * Create a new note
   */
  createNote: async (noteData: CreateNoteRequest): Promise<Note> => {
    try {
      const response = await notesAPI.createNote(noteData);
      return response.data;
    } catch (error) {
      console.error('Error creating note:', error);
      throw error;
    }
  },

  /**
   * Update an existing note
   */
  updateNote: async (id: string, noteData: UpdateNoteRequest): Promise<void> => {
    try {
      await notesAPI.updateNote(id, noteData);
    } catch (error) {
      console.error('Error updating note:', error);
      throw error;
    }
  },

  /**
   * Delete a note by ID
   */
  deleteNote: async (id: string): Promise<void> => {
    try {
      await notesAPI.deleteNote(id);
    } catch (error) {
      console.error('Error deleting note:', error);
      throw error;
    }
  },

  /**
   * Toggle the pin status of a note
   */
  togglePin: async (id: string): Promise<void> => {
    try {
      await notesAPI.togglePin(id);
    } catch (error) {
      console.error('Error toggling pin:', error);
      throw error;
    }
  },
};
