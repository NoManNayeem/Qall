import { useState, useEffect, useCallback } from 'react';
import * as Contacts from 'expo-contacts';
import { Platform, Linking, Alert } from 'react-native';

export interface PermissionsState {
  contacts: boolean;
  phone: boolean;
  loading: boolean;
}

export const usePermissions = () => {
  const [permissions, setPermissions] = useState<PermissionsState>({
    contacts: false,
    phone: false,
    loading: true,
  });

  const checkPermissions = async () => {
    try {
      // Check contacts permission
      const { status: contactsStatus } = await Contacts.getPermissionsAsync();
      
      // Phone permission: Linking.openURL('tel:') works without explicit permission
      // on both iOS and Android, but Android may require CALL_PHONE permission
      // for direct calling (which we handle via Linking, so it should work)
      const phoneAvailable = await Linking.canOpenURL('tel:1234567890');
      
      setPermissions({
        contacts: contactsStatus === 'granted',
        phone: phoneAvailable, // Check if device supports phone calls
        loading: false,
      });
    } catch (error) {
      console.error('Error checking permissions:', error);
      setPermissions({
        contacts: false,
        phone: false,
        loading: false,
      });
    }
  };

  const requestContactsPermission = useCallback(async (): Promise<boolean> => {
    try {
      // First check current status
      const { status: currentStatus } = await Contacts.getPermissionsAsync();
      
      // If already granted, return true
      if (currentStatus === 'granted') {
        setPermissions((prev) => ({
          ...prev,
          contacts: true,
        }));
        return true;
      }
      
      // Request permission
      const { status } = await Contacts.requestPermissionsAsync();
      const granted = status === 'granted';
      
      setPermissions((prev) => ({
        ...prev,
        contacts: granted,
      }));
      
      if (!granted) {
        // Show alert with option to open settings
        Alert.alert(
          'Permission Required',
          'Qall needs access to your contacts to display them in the app. Please enable it in Settings.',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Open Settings',
              onPress: async () => {
                try {
                  if (Platform.OS === 'ios') {
                    await Linking.openURL('app-settings:');
                  } else {
                    await Linking.openSettings();
                  }
                } catch (error) {
                  console.error('Error opening settings:', error);
                }
              },
            },
          ]
        );
      }
      
      return granted;
    } catch (error) {
      console.error('Error requesting contacts permission:', error);
      setPermissions((prev) => ({
        ...prev,
        contacts: false,
      }));
      return false;
    }
  }, []);

  useEffect(() => {
    checkPermissions();
  }, []);

  return {
    permissions,
    requestContactsPermission,
    checkPermissions,
  };
};

