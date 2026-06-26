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
    AsyncStorage.getItem(ONBOARDING_COMPLETE_KEY).then((value) => {
      setOnboardingComplete(value === 'true');
    });
  }, []);

  useEffect(() => {
    if (user) {
      initRevenueCat(user.uid);
    }
  }, [user]);

  if (loading || onboardingComplete === null) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.backgroundPrimary }}>
        <ActivityIndicator color={colors.brand} size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {/* Onboarding is always shown first — auth is the last step inside it */}
      {!onboardingComplete ? (
        <OnboardingScreen onFinish={() => setOnboardingComplete(true)} />
      ) : !user ? (
        // Fallback: onboarding done but somehow not authenticated
        <AuthStack />
      ) : (
        <AppTabs />
      )}
    </NavigationContainer>
  );
}
