import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  TextInput,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { Redirect, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Note } from "../../types/index";
import { storageService } from "../../services/storage";
import { authService } from "@/services/auth";

const COLORS: string[] = [
  "#ffffff",
  "#fef3c7",
  "#d1fae5",
  "#dbeafe",
  "#f3e8ff",
  "#fce7f3",
];

export default function HomeScreen() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [authenticated, setAuthenticated] = useState(false);

  // Always call hooks at the top
  useFocusEffect(
    React.useCallback(() => {
      if (authenticated) {
        fetchNotes();
      }
    }, [authenticated])
  );

  useEffect(() => {
    const checkAuth = async () => {
      const ok = await authService.isAuthenticated();
      setAuthenticated(ok);
      setLoading(false);
    };
    checkAuth();
  }, []);

  // render loading
  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#4f46e5" />
      </View>
    );
  }

  // render redirect
  if (!authenticated) {
    return <Redirect href="/login" />;
  }

  const fetchNotes = async (search: string = "") => {
    try {
      const allNotes = await storageService.getAllNotes();

      // Filter notes based on search query
      const filteredNotes = search
        ? allNotes.filter(
            (note) =>
              note.title.toLowerCase().includes(search.toLowerCase()) ||
              note.content.toLowerCase().includes(search.toLowerCase())
          )
        : allNotes;

      // Sort notes: pinned first, then by updated date
      const sortedNotes = filteredNotes.sort((a, b) => {
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
        return (
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        );
      });

      setNotes(sortedNotes);
    } catch (error) {
      console.error("Error fetching notes:", error);
      Alert.alert("Error", "Failed to fetch notes");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleSearch = (text: string) => {
    setSearchQuery(text);
    fetchNotes(text);
  };

  const handleDelete = (id: string, title: string) => {
    Alert.alert("Delete Note", `Are you sure you want to delete "${title}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => deleteNote(id),
      },
    ]);
  };

  const deleteNote = async (id: string) => {
    try {
      await storageService.deleteNote(id);
      fetchNotes(searchQuery);
    } catch (error) {
      console.error("Error deleting note:", error);
      Alert.alert("Error", "Failed to delete note");
    }
  };

  const togglePin = async (id: string) => {
    try {
      await storageService.togglePin(id);
      fetchNotes(searchQuery);
    } catch (error) {
      console.error("Error toggling pin:", error);
      Alert.alert("Error", "Failed to toggle pin");
    }
  };

  const renderNoteItem = ({ item }: { item: Note }) => (
    <TouchableOpacity
      style={[
        styles.noteItem,
        {
          borderLeftColor: item.isPinned ? "#f59e0b" : "#3b82f6",
          backgroundColor: item.color || "#ffffff",
        },
      ]}
      onPress={() => router.push(`/view-note?id=${item.id}`)}
    >
      <View style={styles.noteContent}>
        <View style={styles.noteHeader}>
          <Text style={styles.noteTitle} numberOfLines={1}>
            {item.title}
          </Text>
          <View style={styles.noteActions}>
            <TouchableOpacity
              onPress={() => togglePin(item.id)}
              style={styles.actionButton}
            >
              <Ionicons
                name={item.isPinned ? "pin" : "pin-outline"}
                size={20}
                color={item.isPinned ? "#f59e0b" : "#6b7280"}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push({pathname: "/edit-note", params: { id: item.id }})}
              style={styles.actionButton}
            >
              <Ionicons name="create-outline" size={20} color="#3b82f6" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => handleDelete(item.id, item.title)}
              style={styles.actionButton}
            >
              <Ionicons name="trash-outline" size={20} color="#ef4444" />
            </TouchableOpacity>
          </View>
        </View>
        <Text style={styles.notePreview} numberOfLines={2}>
          {item.content}
        </Text>
        <Text style={styles.noteDate}>
          {new Date(item.updatedAt).toLocaleDateString()}
        </Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#6b7280" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search notes..."
            value={searchQuery}
            onChangeText={handleSearch}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => handleSearch("")}>
              <Ionicons name="close-circle" size={20} color="#6b7280" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Notes List */}
      <FlatList
        data={notes}
        renderItem={renderNoteItem}
        keyExtractor={(item) => item.id}
        refreshing={refreshing}
        onRefresh={() => {
          setRefreshing(true);
          fetchNotes(searchQuery);
        }}
        contentContainerStyle={styles.notesList}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="document-text-outline" size={64} color="#9ca3af" />
            <Text style={styles.emptyText}>No notes found</Text>
          </View>
        }
      />

      {/* Add Note Button */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => router.push("/add-note")}
      >
        <Ionicons name="add" size={30} color="white" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  searchContainer: {
    padding: 16,
    backgroundColor: "white",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f1f5f9",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    color: "#1e293b",
  },
  notesList: {
    padding: 8,
    flexGrow: 1,
  },
  noteItem: {
    margin: 8,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 6,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  noteContent: {
    flex: 1,
  },
  noteHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  noteTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1e293b",
    flex: 1,
    marginRight: 8,
  },
  noteActions: {
    flexDirection: "row",
  },
  actionButton: {
    padding: 4,
    marginLeft: 4,
  },
  notePreview: {
    fontSize: 14,
    color: "#64748b",
    marginBottom: 8,
    lineHeight: 20,
  },
  noteDate: {
    fontSize: 12,
    color: "#94a3b8",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 80,
  },
  emptyText: {
    fontSize: 18,
    color: "#64748b",
    marginTop: 16,
  },
  addButton: {
    position: "absolute",
    bottom: 24,
    right: 24,
    width: 64,
    height: 64,
    backgroundColor: "#4f46e5",
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});
