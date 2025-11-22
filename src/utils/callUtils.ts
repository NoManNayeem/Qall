import { Linking, Platform, PermissionsAndroid, Alert } from 'react-native';
import Constants from 'expo-constants';

/**
 * Formats a phone number for display (simple format, no country code)
 */
export const formatPhoneNumber = (phoneNumber: string): string => {
  // Remove all non-digit characters
  const cleaned = phoneNumber.replace(/\D/g, '');

  // Simple formatting for US numbers (10 digits)
  if (cleaned.length === 0) {
    return '';
  } else if (cleaned.length <= 3) {
    return cleaned;
  } else if (cleaned.length <= 6) {
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3)}`;
  } else if (cleaned.length <= 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  } else {
    // For longer numbers, just show last 10 digits formatted
    const last10 = cleaned.slice(-10);
    return `(${last10.slice(0, 3)}) ${last10.slice(3, 6)}-${last10.slice(6)}`;
  }
};

/**
 * Initiates a phone call
 * Uses RNImmediatePhoneCall on Android for direct calling.
 */
export const makeCall = async (phoneNumber: string): Promise<void> => {
  const cleaned = phoneNumber.replace(/\D/g, '');
  if (cleaned.length === 0) {
    throw new Error('Invalid phone number');
  }

  const url = `tel:${cleaned}`;

  try {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CALL_PHONE,
        {
          title: 'Phone Call Permission',
          message: 'Qall needs access to make phone calls directly.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        }
      );

      if (granted === PermissionsAndroid.RESULTS.GRANTED) {
        // DISABLED FOR EXPO GO STABILITY
        // Uncomment for Development Build

        const isExpoGo = Constants.appOwnership === 'expo';

        if (!isExpoGo) {
          try {
            const RNImmediatePhoneCall = require('react-native-immediate-phone-call').default;
            RNImmediatePhoneCall.immediatePhoneCall(cleaned);
            return;
          } catch (e) {
            console.warn('RNImmediatePhoneCall not found, falling back to dialer');
          }
        } else {
          console.log('Direct calling disabled in Expo Go');
        }


        // Fallback for Expo Go or if module fails
        await Linking.openURL(url);
        return;
      } else {
        Alert.alert('Permission Denied', 'Using system dialer instead.');
      }
    }

    // Fallback or iOS
    const canOpen = await Linking.canOpenURL(url);

    if (!canOpen) {
      throw new Error('This device cannot make phone calls');
    }

    // Open the dialer/call directly
    await Linking.openURL(url);
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to initiate phone call');
  }
};

/**
 * Formats call duration
 */
export const formatDuration = (seconds: number): string => {
  if (seconds < 60) {
    return `${seconds}s`;
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  if (minutes < 60) {
    return remainingSeconds > 0
      ? `${minutes}m ${remainingSeconds}s`
      : `${minutes}m`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return remainingMinutes > 0
    ? `${hours}h ${remainingMinutes}m`
    : `${hours}h`;
};

/**
 * Formats timestamp for display
 */
export const formatTimestamp = (date: Date): string => {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) {
    return 'Just now';
  } else if (minutes < 60) {
    return `${minutes} min ago`;
  } else if (hours < 24) {
    return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  } else if (days === 1) {
    return 'Yesterday';
  } else if (days < 7) {
    return `${days} days ago`;
  } else {
    return date.toLocaleDateString();
  }
};

/**
 * Groups call history by date
 */
export const groupCallHistoryByDate = (history: any[]): any[] => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const thisWeek = new Date(today);
  thisWeek.setDate(thisWeek.getDate() - 7);

  const groups: { [key: string]: any[] } = {
    'Today': [],
    'Yesterday': [],
    'This Week': [],
    'Older': [],
  };

  history.forEach((item) => {
    const itemDate = new Date(item.timestamp);
    if (itemDate >= today) {
      groups['Today'].push(item);
    } else if (itemDate >= yesterday) {
      groups['Yesterday'].push(item);
    } else if (itemDate >= thisWeek) {
      groups['This Week'].push(item);
    } else {
      groups['Older'].push(item);
    }
  });

  return Object.entries(groups)
    .filter(([_, data]) => data.length > 0)
    .map(([title, data]) => ({ title, data }));
};

