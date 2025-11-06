import { authService } from '@/services/auth';
import { Ionicons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import { Alert, TouchableOpacity } from 'react-native';


export default function RootLayout() {
    const handleLogout = async () => {
      try {
        await authService.logout(); // Clear token/session
        router.replace("/login"); // Redirect to login
      } catch (error) {
        console.error("Logout failed:", error);
        Alert.alert("Error", "Failed to logout");
      }
    };
  return (
    <>
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: "#4f46e5",
          },
          headerTintColor: "#fff",
          headerTitleStyle: {
            fontWeight: "bold",
          },
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            title: "My Notes",
            headerRight: () => (
              <TouchableOpacity
                onPress={handleLogout}
                style={{ marginRight: 16 }}
              >
                <Ionicons name="log-out-outline" size={24} color="white" />
              </TouchableOpacity>
            ),
          }}
        />
        <Stack.Screen
          name="add-note"
          options={{
            title: "Add New Note",
            presentation: "modal",
          }}
        />
        <Stack.Screen
          name="edit-note"
          options={{
            title: "Edit Note",
            presentation: "modal",
          }}
        />
        <Stack.Screen
          name="view-note"
          options={{
            title: "View Note",
          }}
        />
      </Stack>
    </>
  );
}