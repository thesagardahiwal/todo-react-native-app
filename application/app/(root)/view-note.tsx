import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Note } from '../../types/index';
import { storageService } from '../../services/storage';

export default function ViewNoteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [note, setNote] = useState<Note | null>(null);

  useEffect(() => {
    if (id) {
      loadNote();
    }
  }, [id]);

  const loadNote = async () => {
    try {
      const noteData = await storageService.getNote(id);
      if (noteData) {
        setNote(noteData);
      }
    } catch (error) {
      console.error('Error loading note:', error);
      Alert.alert('Error', 'Failed to load note');
    }
  };

  const handleDelete = (): void => {
    if (!note) return;

    Alert.alert(
      'Delete Note',
      `Are you sure you want to delete "${note.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: deleteNote,
        },
      ]
    );
  };

  const deleteNote = async (): Promise<void> => {
    if (!note) return;

    try {
      await storageService.deleteNote(note.id);
      router.back();
    } catch (error) {
      console.error('Error deleting note:', error);
      Alert.alert('Error', 'Failed to delete note');
    }
  };

  const togglePin = async (): Promise<void> => {
    if (!note) return;

    try {
      await storageService.togglePin(note.id);
      router.back();
    } catch (error) {
      console.error('Error toggling pin:', error);
      Alert.alert('Error', 'Failed to toggle pin');
    }
  };

  if (!note) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: note.color || '#ffffff' }]}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>
            {note.title}
          </Text>
          <View style={styles.dateInfo}>
            <View style={styles.dateRow}>
              <Ionicons name="calendar-outline" size={16} color="#6b7280" />
              <Text style={styles.dateText}>
                Created: {new Date(note.createdAt).toLocaleString()}
              </Text>
            </View>
            <View style={styles.dateRow}>
              <Ionicons name="time-outline" size={16} color="#6b7280" />
              <Text style={styles.dateText}>
                Updated: {new Date(note.updatedAt).toLocaleString()}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.contentContainer}>
          <Text style={styles.contentText}>
            {note.content}
          </Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.actionButton, styles.pinButton]}
            onPress={togglePin}
          >
            <Ionicons
              name={note.isPinned ? 'pin' : 'pin-outline'}
              size={20}
              color={note.isPinned ? '#f59e0b' : '#6b7280'}
            />
            <Text style={styles.actionButtonText}>
              {note.isPinned ? 'Unpin' : 'Pin'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.editButton]}
            onPress={() => router.push(`/edit-note?id=${note.id}`)}
          >
            <Ionicons name="create-outline" size={20} color="#3b82f6" />
            <Text style={styles.actionButtonText}>Edit</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.deleteButton]}
            onPress={handleDelete}
          >
            <Ionicons name="trash-outline" size={20} color="#ef4444" />
            <Text style={styles.actionButtonText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 16,
  },
  dateInfo: {
    gap: 4,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 14,
    color: '#6b7280',
    marginLeft: 6,
  },
  contentContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  contentText: {
    fontSize: 16,
    color: '#1e293b',
    lineHeight: 24,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  pinButton: {
    borderColor: '#f59e0b',
    borderWidth: 1,
  },
  editButton: {
    borderColor: '#3b82f6',
    borderWidth: 1,
  },
  deleteButton: {
    borderColor: '#ef4444',
    borderWidth: 1,
  },
  actionButtonText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600',
  },
});