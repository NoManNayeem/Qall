import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { Avatar, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { CallHistoryItem as CallHistoryItemType } from '../types';
import { formatPhoneNumber, formatTimestamp, formatDuration } from '../utils/callUtils';
import { gradients } from '../theme/theme';

interface CallHistoryItemProps {
  call: CallHistoryItemType;
  onPress: (call: CallHistoryItemType) => void;
  onCall?: (phoneNumber: string) => void;
}

export const CallHistoryItem: React.FC<CallHistoryItemProps> = ({
  call,
  onPress,
  onCall,
}) => {
  const theme = useTheme();

  const getIcon = () => {
    switch (call.type) {
      case 'incoming':
        return 'phone-incoming';
      case 'outgoing':
        return 'phone-outgoing';
      case 'missed':
        return 'phone-missed';
      default:
        return 'phone';
    }
  };

  const getIconColor = () => {
    switch (call.type) {
      case 'incoming':
        return theme.colors.primary;
      case 'outgoing':
        return theme.colors.secondary;
      case 'missed':
        return theme.colors.error;
      default:
        return theme.colors.onSurfaceVariant;
    }
  };

  const handleCall = (e: any) => {
    e.stopPropagation();
    if (onCall) {
      onCall(call.phoneNumber);
    }
  };

  return (
    <TouchableOpacity onPress={() => onPress(call)} activeOpacity={0.7} style={styles.container}>
      <View style={styles.content}>
        <View style={styles.avatarContainer}>
          <LinearGradient
            colors={call.type === 'missed' ? ['#FF3D00', '#B71C1C'] : gradients.glass}
            style={styles.avatarGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <MaterialCommunityIcons
              name={getIcon()}
              size={24}
              color={call.type === 'missed' ? '#FFF' : getIconColor()}
            />
          </LinearGradient>
        </View>

        <View style={styles.infoContainer}>
          <Text style={[styles.name, { color: theme.colors.onSurface }]} numberOfLines={1}>
            {call.contactName || formatPhoneNumber(call.phoneNumber)}
          </Text>
          <View style={styles.detailsRow}>
            <Text style={[styles.timestamp, { color: theme.colors.onSurfaceVariant }]}>
              {formatTimestamp(call.timestamp)}
            </Text>
            {call.duration !== undefined && call.duration > 0 && (
              <Text style={[styles.duration, { color: theme.colors.onSurfaceVariant }]}>
                • {formatDuration(call.duration)}
              </Text>
            )}
          </View>
        </View>

        {onCall && (
          <TouchableOpacity
            onPress={handleCall}
            style={styles.callButton}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={gradients.primary}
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
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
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
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timestamp: {
    fontSize: 13,
  },
  duration: {
    fontSize: 13,
    marginLeft: 4,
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
    shadowColor: '#00E5FF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
});

