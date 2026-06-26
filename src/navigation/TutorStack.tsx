import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TutorScreen } from '../screens/tutor/TutorScreen';
import { TutorChatScreen } from '../screens/tutor/TutorChatScreen';

export type TutorStackParamList = {
  TutorSessions: undefined;
  TutorChat: { sessionId?: string };
};

const Stack = createNativeStackNavigator<TutorStackParamList>();

export function TutorStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="TutorSessions" component={TutorScreen} />
      <Stack.Screen name="TutorChat" component={TutorChatScreen} />
    </Stack.Navigator>
  );
}
