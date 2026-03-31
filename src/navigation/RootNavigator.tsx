import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { View, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../hooks/useAuth';
import { initRevenueCat } from '../services/revenuecat';
import { AuthStack } from './AuthStack';
import { AppTabs } from './AppTabs';
import { OnboardingScreen, ONBOARDING_COMPLETE_KEY } from '../screens/onboarding/OnboardingScreen';
import { colors } from '../theme';

export function RootNavigator() {
  const { user, loading } = useAuth();
  const [onboardingComplete, setOnboardingComplete] = useState<boolean | null>(null);

  useEffect(() => {
    // Check if onboarding has been completed before
    AsyncStorage.getItem(ONBOARDING_COMPLETE_KEY).then((value) => {
      setOnboardingComplete(value === 'true');
    });
  }, []);

  useEffect(() => {
    // Initialize RevenueCat with the Firebase user ID for cross-platform sync
    if (user) {
      initRevenueCat(user.uid);
    }
  }, [user]);

  // Show spinner while checking auth state and onboarding status
  if (loading || onboardingComplete === null) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.backgroundPrimary }}>
        <ActivityIndicator color={colors.accentPrimary} size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {!user ? (
        <AuthStack />
      ) : !onboardingComplete ? (
        <OnboardingScreen onFinish={() => setOnboardingComplete(true)} />
      ) : (
        <AppTabs />
      )}
    </NavigationContainer>
  );
}
