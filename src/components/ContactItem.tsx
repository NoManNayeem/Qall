import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { Avatar, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Contact } from '../types';
import { formatPhoneNumber } from '../utils/callUtils';
import { gradients } from '../theme/theme';

interface ContactItemProps {
  contact: Contact;
  onPress: (contact: Contact) => void;
  onCall?: (phoneNumber: string) => void;
}

export const ContactItem: React.FC<ContactItemProps> = ({
  contact,
  onPress,
  onCall,
}) => {
  const theme = useTheme();
  const primaryPhone = contact.phoneNumbers[0] || '';

  const handleCall = (e: any) => {
    e.stopPropagation();
    if (onCall && primaryPhone) {
      onCall(primaryPhone);
    }
  };

  return (
    <TouchableOpacity onPress={() => onPress(contact)} activeOpacity={0.7} style={styles.container}>
      <View style={styles.content}>
        <View style={styles.avatarContainer}>
          {contact.imageUri ? (
            <Avatar.Image
              size={50}
              source={{ uri: contact.imageUri }}
            />
          ) : (
            <LinearGradient
              colors={gradients.primary}
              style={styles.avatarGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.initials}>
                {contact.name.charAt(0).toUpperCase()}
              </Text>
            </LinearGradient>
          )}
        </View>

        <View style={styles.infoContainer}>
          <Text style={[styles.name, { color: theme.colors.onSurface }]} numberOfLines={1}>
            {contact.name}
          </Text>
          <Text style={[styles.phone, { color: theme.colors.onSurfaceVariant }]}>
            {formatPhoneNumber(primaryPhone)}
          </Text>
        </View>

        {onCall && (
          <TouchableOpacity
            onPress={handleCall}
            style={styles.callButton}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={gradients.secondary}
              style={styles.callButtonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <MaterialCommunityIcons
                name="phone"
                size={20}
                color="#FFF"
              />
            </LinearGradient>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    marginRight: 16,
  },
  avatarGradient: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  initials: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: '600',
  },
  infoContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  phone: {
    fontSize: 14,
  },
  callButton: {
    marginLeft: 12,
  },
  callButtonGradient: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#FF2975',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
});

