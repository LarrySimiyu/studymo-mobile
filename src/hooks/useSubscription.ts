import { useState, useEffect } from 'react';
import { CustomerInfo } from 'react-native-purchases';
import { getCustomerInfo } from '../services/revenuecat';
import { useAuth } from './useAuth';

interface SubscriptionState {
  customerInfo: CustomerInfo | null;
  isActive: boolean;
  loading: boolean;
}

/**
 * Fetch RevenueCat subscription status for the current user.
 */
export function useSubscription(): SubscriptionState {
  const { user } = useAuth();
  const [state, setState] = useState<SubscriptionState>({
    customerInfo: null,
    isActive: false,
    loading: false,
  });

  useEffect(() => {
    if (!user) {
      setState({ customerInfo: null, isActive: false, loading: false });
      return;
    }

    setState((s) => ({ ...s, loading: true }));
    getCustomerInfo()
      .then((info) => {
        // activeSubscriptions is a Set of product IDs with active entitlements
        const isActive = Object.keys(info.entitlements.active).length > 0;
        setState({ customerInfo: info, isActive, loading: false });
      })
      .catch(() => setState((s) => ({ ...s, loading: false })));
  }, [user]);

  return state;
}
