import React, { useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { OnboardingData, ONBOARDING_STORAGE_KEY, requiresGpa } from './types';
import { StepGradeLevel } from './steps/StepGradeLevel';
import { StepGpa } from './steps/StepGpa';
import { StepGoalGpa } from './steps/StepGoalGpa';
import { StepSubjects } from './steps/StepSubjects';
import { StepLearningStyle } from './steps/StepLearningStyle';
import { StepStruggles } from './steps/StepStruggles';
import { StepMainGoal } from './steps/StepMainGoal';
import { StepAuth } from './steps/StepAuth';
import { api } from '../../services/api';

export const ONBOARDING_COMPLETE_KEY = '@onboarding_complete';

interface Props {
  onFinish: () => void;
}

const DEFAULT_DATA: OnboardingData = {
  gradeLevel: null,
  gpa: 3.2,
  goalGpa: 3.2,
  subjects: [],
  learningStyle: null,
  struggles: [],
  mainGoal: null,
};

/**
 * Step indices (0-based internally).
 * Steps 1 and 2 (GPA + Goal GPA) are conditionally skipped
 * for grad / self_learner / other grade levels.
 */
type StepKey =
  | 'gradeLevel'
  | 'gpa'
  | 'goalGpa'
  | 'subjects'
  | 'learningStyle'
  | 'struggles'
  | 'mainGoal'
  | 'auth';

const ALL_STEPS: StepKey[] = [
  'gradeLevel',
  'gpa',
  'goalGpa',
  'subjects',
  'learningStyle',
  'struggles',
  'mainGoal',
  'auth',
];

function getSteps(gradeLevel: string | null): StepKey[] {
  if (!requiresGpa(gradeLevel)) {
    return ALL_STEPS.filter((s) => s !== 'gpa' && s !== 'goalGpa');
  }
  return ALL_STEPS;
}

async function saveProgress(data: OnboardingData) {
  await AsyncStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(data));
}

async function syncProfile(data: OnboardingData) {
  await api.post('/profile/sync', {
    gradeLevel: data.gradeLevel,
    subjects: data.subjects,
    learningStyle: data.learningStyle,
    struggles: data.struggles,
    mainGoal: data.mainGoal,
    gpa: data.gpa,
    goalGpa: data.goalGpa,
    hoursPerWeek: 10,
    completedSteps: [],
  });
}

export function OnboardingScreen({ onFinish }: Props) {
  const [data, setData] = useState<OnboardingData>(DEFAULT_DATA);
  const [stepIndex, setStepIndex] = useState(0);

  const steps = getSteps(data.gradeLevel);
  const currentStep = steps[stepIndex]!;
  const totalSteps = steps.length;
  // Display step number is 1-based
  const displayStep = stepIndex + 1;

  function update(patch: Partial<OnboardingData>) {
    const next = { ...data, ...patch };
    setData(next);
    saveProgress(next);
  }

  function goNext() {
    setStepIndex((i) => i + 1);
  }

  function goBack() {
    setStepIndex((i) => Math.max(0, i - 1));
  }

  async function handleAuthSuccess() {
    // Sync collected profile data to API, then mark onboarding done
    try {
      await syncProfile(data);
    } catch {
      // Non-fatal — user is authed, don't block them
    }
    await AsyncStorage.multiSet([
      [ONBOARDING_COMPLETE_KEY, 'true'],
    ]);
    await AsyncStorage.removeItem(ONBOARDING_STORAGE_KEY);
    onFinish();
  }

  switch (currentStep) {
    case 'gradeLevel':
      return (
        <StepGradeLevel
          value={data.gradeLevel}
          onNext={(gradeLevel) => {
            update({ gradeLevel });
            goNext();
          }}
        />
      );

    case 'gpa':
      return (
        <StepGpa
          value={data.gpa}
          onNext={(gpa) => { update({ gpa }); goNext(); }}
          onBack={goBack}
          stepIndex={displayStep}
          totalSteps={totalSteps}
        />
      );

    case 'goalGpa':
      return (
        <StepGoalGpa
          value={data.goalGpa}
          currentGpa={data.gpa}
          onNext={(goalGpa) => { update({ goalGpa }); goNext(); }}
          onBack={goBack}
          stepIndex={displayStep}
          totalSteps={totalSteps}
        />
      );

    case 'subjects':
      return (
        <StepSubjects
          value={data.subjects}
          onNext={(subjects) => { update({ subjects }); goNext(); }}
          onBack={goBack}
          stepIndex={displayStep}
          totalSteps={totalSteps}
        />
      );

    case 'learningStyle':
      return (
        <StepLearningStyle
          value={data.learningStyle}
          onNext={(learningStyle) => { update({ learningStyle }); goNext(); }}
          onBack={goBack}
          stepIndex={displayStep}
          totalSteps={totalSteps}
        />
      );

    case 'struggles':
      return (
        <StepStruggles
          value={data.struggles}
          onNext={(struggles) => { update({ struggles }); goNext(); }}
          onBack={goBack}
          stepIndex={displayStep}
          totalSteps={totalSteps}
        />
      );

    case 'mainGoal':
      return (
        <StepMainGoal
          value={data.mainGoal}
          onNext={(mainGoal) => { update({ mainGoal }); goNext(); }}
          onBack={goBack}
          stepIndex={displayStep}
          totalSteps={totalSteps}
        />
      );

    case 'auth':
      return (
        <StepAuth
          onSuccess={handleAuthSuccess}
          onBack={goBack}
          stepIndex={displayStep}
          totalSteps={totalSteps}
        />
      );
  }
}
