import { Stack } from 'expo-router';
import { Platform, useColorScheme } from 'react-native';
import { useEffect } from 'react';
import {
  ThemeProvider,
  DefaultTheme,
  DarkTheme,
} from '@react-navigation/native';
import Colors from '@/constants/Colors';
import * as SQLite from 'expo-sqlite';
import { SQLiteProvider } from 'expo-sqlite';
import { DATABASE_NAME } from '@/db/schema';
import { migrateDbIfNeeded } from '@/db';
import { useDrizzleStudio } from 'expo-drizzle-studio-plugin';
import { useWorkouts } from '@/store/currentWorkoutStore';

import { GestureHandlerRootView } from 'react-native-gesture-handler';

DarkTheme.colors.primary = Colors.dark.tint;
DefaultTheme.colors.primary = Colors.light.tint;

function DrizzleStudioDevTools() {
  const db = SQLite.openDatabaseSync(DATABASE_NAME);

  useDrizzleStudio(db);

  return null;
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const loadWorkouts = useWorkouts((state) => state.loadWorkouts);

  useEffect(() => {
    if (Platform.OS === 'web') {
      return;
    }

    void loadWorkouts();
  }, [loadWorkouts]);

  const content = (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="index" options={{ title: 'Home' }} />
        <Stack.Screen name="workout/current" options={{ title: 'Workout' }} />
        <Stack.Screen name="workout/[id]" options={{ title: 'Workout' }} />
      </Stack>
    </ThemeProvider>
  );

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {Platform.OS === 'web' ? (
        content
      ) : (
        <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrateDbIfNeeded}>
          <DrizzleStudioDevTools />
          {content}
        </SQLiteProvider>
      )}
    </GestureHandlerRootView>
  );
}
