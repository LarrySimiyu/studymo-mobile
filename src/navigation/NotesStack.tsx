import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NotesScreen } from '../screens/notes/NotesScreen';
import { DocumentDetailScreen } from '../screens/notes/DocumentDetailScreen';

export type NotesStackParamList = {
  NotesList: undefined;
  DocumentDetail: { documentId: string; title: string };
};

const Stack = createNativeStackNavigator<NotesStackParamList>();

export function NotesStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="NotesList" component={NotesScreen} />
      <Stack.Screen name="DocumentDetail" component={DocumentDetailScreen} />
    </Stack.Navigator>
  );
}
