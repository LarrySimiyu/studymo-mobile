# boilerplate-mobile

React Native + Expo bare workflow mobile app for AI-powered apps. Includes Firebase Auth, RevenueCat subscriptions, a typed API client, full navigation setup, and dark-themed UI components.

## Stack

- **Framework**: React Native (Expo bare workflow) + TypeScript (strict)
- **Navigation**: React Navigation (Stack + Bottom Tabs)
- **Auth**: React Native Firebase (email/password)
- **Subscriptions**: RevenueCat
- **Notifications**: Expo Notifications + FCM
- **Media**: expo-av (audio/video), expo-camera
- **Storage**: AsyncStorage

## Quick Start

### 1. Clone and install

```bash
git clone <repo-url>
cd boilerplate-mobile
npm install
npx pod-install  # iOS only — installs CocoaPods dependencies
```

### 2. Configure Firebase

Download your Firebase native config files and place them at the project root:
- **iOS**: `GoogleService-Info.plist`
- **Android**: `google-services.json`

These files are gitignored for security.

### 3. Configure environment

```bash
cp .env.example .env
```

Fill in `EXPO_PUBLIC_REVENUECAT_IOS_KEY` and `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY`.

### 4. Run in development

```bash
# iOS
npm run ios

# Android
npm run android
```

## Environment Variables

| Variable | Description |
|---|---|
| `EXPO_PUBLIC_API_URL` | Backend API base URL (boilerplate-api) |
| `EXPO_PUBLIC_REVENUECAT_IOS_KEY` | RevenueCat iOS SDK key |
| `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY` | RevenueCat Android SDK key |

## Key Patterns

### Making authenticated API calls

```typescript
import { api } from '@/services/api';

const { data, error } = await api.get<MyType>('/endpoint');
const { data, error } = await api.post<ResponseType>('/endpoint', { key: 'value' });
```

### Checking subscription status

```typescript
import { useSubscription } from '@/hooks/useSubscription';

const { isActive, loading } = useSubscription();
```

### Styling convention

All components use `StyleSheet.create()` and import values from `src/theme/index.ts`. No hardcoded colors or spacing.

```typescript
import { colors, spacing, fontSize } from '../theme';

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.backgroundPrimary,
    padding: spacing.md,
  },
});
```

## Navigation Flow

```
RootNavigator
├── (no user) → AuthStack
│   ├── WelcomeScreen
│   ├── SignInScreen
│   └── SignUpScreen
├── (user + onboarding incomplete) → OnboardingScreen
└── (user + onboarding complete) → AppTabs
    ├── HomeScreen
    └── PaywallScreen
```

## Deploying

Build with EAS Build:

```bash
npm install -g eas-cli
eas build --platform ios
eas build --platform android
```
