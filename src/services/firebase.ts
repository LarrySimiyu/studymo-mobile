// React Native Firebase initializes automatically via native modules
// (GoogleService-Info.plist on iOS, google-services.json on Android).
// This file simply re-exports the auth instance for convenience.
import auth from '@react-native-firebase/auth';

export { auth };

/**
 * Get the current user's ID token.
 * Throws if no user is signed in.
 */
export async function getIdToken(): Promise<string> {
  const user = auth().currentUser;
  if (!user) throw new Error('No authenticated user');
  return user.getIdToken();
}
