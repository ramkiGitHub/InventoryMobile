/**
 * Network Utility Hooks and Functions
 */

import { useState, useEffect } from 'react';
import { Alert } from 'react-native';

/**
 * Hook to detect network connectivity
 */
export const useNetworkStatus = () => {
  const [isConnected, setIsConnected] = useState(true);
  const [isInternetReachable, setIsInternetReachable] = useState(true);

  useEffect(() => {
    // Note: For full implementation, install @react-native-community/netinfo
    // For now, we'll assume connected
    // import NetInfo from '@react-native-community/netinfo';
    // const unsubscribe = NetInfo.addEventListener(state => {
    //   setIsConnected(state.isConnected ?? true);
    //   setIsInternetReachable(state.isInternetReachable ?? true);
    // });
    // return () => unsubscribe();
  }, []);

  return { isConnected, isInternetReachable };
};

/**
 * Retry logic for API calls with exponential backoff
 */
export const fetchWithRetry = async <T>(
  fetchFn: () => Promise<T>,
  options: {
    retries?: number;
    initialDelay?: number;
    onRetry?: (attempt: number, error: any) => void;
  } = {}
): Promise<T> => {
  const { retries = 3, initialDelay = 1000, onRetry } = options;
  let lastError: any;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fetchFn();
    } catch (error) {
      lastError = error;
      
      if (attempt < retries) {
        const delay = initialDelay * Math.pow(2, attempt);
        onRetry?.(attempt + 1, error);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError;
};

/**
 * Check network connection and show alert if offline
 */
export const checkNetworkAndAlert = async (): Promise<boolean> => {
  // Note: For full implementation, use @react-native-community/netinfo
  // For now, we'll assume online
  // const state = await NetInfo.fetch();
  // if (!state.isConnected) {
  //   Alert.alert(
  //     'No Internet Connection',
  //     'Please check your internet connection and try again.'
  //   );
  //   return false;
  // }
  return true;
};

/**
 * Wrapper for API calls with offline detection
 */
export const fetchWithOfflineCheck = async <T>(
  fetchFn: () => Promise<T>,
  options?: {
    showAlert?: boolean;
    onOffline?: () => void;
  }
): Promise<T | null> => {
  const { showAlert = true, onOffline } = options || {};

  // Check network status
  // const isOnline = await checkNetworkAndAlert();
  // if (!isOnline) {
  //   onOffline?.();
  //   return null;
  // }

  try {
    return await fetchFn();
  } catch (error: any) {
    // Check if error is network-related
    if (error.message?.includes('Network') || error.message?.includes('fetch')) {
      if (showAlert) {
        Alert.alert(
          'Network Error',
          'Unable to connect to server. Please check your connection.'
        );
      }
      onOffline?.();
    }
    throw error;
  }
};
