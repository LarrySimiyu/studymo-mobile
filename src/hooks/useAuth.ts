import { useState, useEffect } from 'react';
import { FirebaseAuthTypes } from '@react-native-firebase/auth';
import { auth } from '../services/firebase';

interface AuthState {
  user: FirebaseAuthTypes.User | null;
  loading: boolean;
}

/**
 * Subscribe to Firebase auth state. Returns the current user and loading flag.
 */
export function useAuth(): AuthState {
  const [state, setState] = useState<AuthState>({ user: null, loading: true });

  useEffect(() => {
    const unsubscribe = auth().onAuthStateChanged((user) => {
      setState({ user, loading: false });
    });
    return unsubscribe;
  }, []);

  return state;
}
