import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StudyHubScreen } from '../screens/study/StudyHubScreen';
import { PracticeExamsScreen } from '../screens/study/PracticeExamsScreen';
import { PracticeExamTakeScreen } from '../screens/study/PracticeExamTakeScreen';
import { PracticeExamResultsScreen } from '../screens/study/PracticeExamResultsScreen';
import { StudyPlansScreen } from '../screens/study/StudyPlansScreen';
import { StudyPlanDetailScreen } from '../screens/study/StudyPlanDetailScreen';
import { TasksScreen } from '../screens/study/TasksScreen';
import { TimerScreen } from '../screens/study/TimerScreen';

export type StudyStackParamList = {
  StudyHub: undefined;
  PracticeExams: undefined;
  PracticeExamTake: { examId: string; title: string };
  PracticeExamResults: {
    examId: string;
    earnedPoints: number;
    totalPoints: number;
    questionsJson: string;
    answersJson: string;
    gradingJson: string;
  };
  StudyPlans: undefined;
  StudyPlanDetail: { planId: string; title: string };
  Tasks: undefined;
  Timer: undefined;
};

const Stack = createNativeStackNavigator<StudyStackParamList>();

export function StudyStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="StudyHub" component={StudyHubScreen} />
      <Stack.Screen name="PracticeExams" component={PracticeExamsScreen} />
      <Stack.Screen name="PracticeExamTake" component={PracticeExamTakeScreen} />
      <Stack.Screen name="PracticeExamResults" component={PracticeExamResultsScreen} />
      <Stack.Screen name="StudyPlans" component={StudyPlansScreen} />
      <Stack.Screen name="StudyPlanDetail" component={StudyPlanDetailScreen} />
      <Stack.Screen name="Tasks" component={TasksScreen} />
      <Stack.Screen name="Timer" component={TimerScreen} />
    </Stack.Navigator>
  );
}
