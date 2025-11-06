import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  StyleSheet,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Note } from '../../types/index';
import { storageService } from '../../services/storage';

const COLORS: string[] = [
  '#ffffff', '#fef3c7', '#d1fae5', '#dbeafe', '#f3e8ff', '#fce7f3',
];

export default function EditNoteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  console.log('Editing note with id:', id);
  const [note, setNote] = useState<Note | null>(null);
  const [title, setTitle] = useState<string>('');
  const [content, setContent] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('#ffffff');
  const [isPinned, setIsPinned] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (id) {
      loadNote();
    }
  }, [id]);

  const loadNote = async () => {
    try {
      const noteData = await storageService.getNote(id);
      console.log('Loaded note data:', noteData);
      if (noteData) {
        setNote(noteData);
        setTitle(noteData.title);
        setContent(noteData.content);
        setSelectedColor(noteData.color || '#ffffff');
        setIsPinned(noteData.isPinned);
      }
    } catch (error) {
      console.error('Error loading note:', error);
      Alert.alert('Error', 'Failed to load note');
    }
  };

  const handleSave = async (): Promise<void> => {
    if (!title.trim() || !content.trim()) {
      Alert.alert('Validation Error', 'Title and content are required');
      return;
    }

    if (!note) return;

    setLoading(true);
    try {
      const success = await storageService.updateNote(note.id, {
        title: title.trim(),
        content: content.trim(),
        color: selectedColor,
        isPinned: isPinned,
      });

      if (success) {
        router.back();
      } else {
        Alert.alert('Error', 'Failed to update note');
      }
    } catch (error) {
      console.error('Error updating note:', error);
      Alert.alert('Error', 'Failed to update note');
    } finally {
      setLoading(false);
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
    <ScrollView style={styles.container}>
      <View style={styles.formContainer}>
        {/* Color Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Note Color</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.colorContainer}>
              {COLORS.map((color) => (
                <TouchableOpacity
                  key={color}
                  style={[
                    styles.colorOption,
                    {
                      backgroundColor: color,
                      borderColor: selectedColor === color ? '#4f46e5' : '#d1d5db',
                    },
                  ]}
                  onPress={() => setSelectedColor(color)}
                />
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Pin Toggle */}
        <TouchableOpacity
          style={styles.pinToggle}
          onPress={() => setIsPinned(!isPinned)}
        >
          <View style={[
            styles.pinIndicator,
            isPinned && styles.pinIndicatorActive
          ]} />
          <Text style={styles.pinText}>Pin Note</Text>
        </TouchableOpacity>

        {/* Title Input */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Title</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Enter note title"
            placeholderTextColor="#9ca3af"
            value={title}
            onChangeText={setTitle}
            maxLength={100}
          />
        </View>

        {/* Content Input */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Content</Text>
          <TextInput
            style={[styles.textInput, styles.contentInput]}
            placeholder="Enter note content"
            placeholderTextColor="#9ca3af"
            value={content}
            onChangeText={setContent}
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={[styles.saveButton, loading && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={loading}
        >
          <Text style={styles.saveButtonText}>
            {loading ? 'Saving...' : 'Update Note'}
          </Text>
        </TouchableOpacity>

        {/* Cancel Button */}
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => router.back()}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  formContainer: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  colorContainer: {
    flexDirection: 'row',
  },
  colorOption: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 3,
    marginRight: 12,
  },
  pinToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  pinIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#9ca3af',
    marginRight: 12,
  },
  pinIndicatorActive: {
    backgroundColor: '#f59e0b',
    borderColor: '#f59e0b',
  },
  pinText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  textInput: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#d1d5db',
    fontSize: 16,
    color: '#1e293b',
  },
  contentInput: {
    minHeight: 200,
    textAlignVertical: 'top',
  },
  saveButton: {
    backgroundColor: '#4f46e5',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  cancelButton: {
    backgroundColor: '#6b7280',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
});