import React, { useState, useCallback, useMemo, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Keyboard,
  useWindowDimensions,
  StatusBar,
} from 'react-native';
import {
  Text,
  useTheme,
  Surface,
  ActivityIndicator,
  Banner,
} from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { TabView, SceneMap, TabBar } from 'react-native-tab-view';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { DialPad } from '../components/DialPad';
import { ContactItem } from '../components/ContactItem';
import { CallHistoryItem } from '../components/CallHistoryItem';
import { SearchBar } from '../components/SearchBar';
import { useContacts } from '../hooks/useContacts';
import { useCallHistory } from '../hooks/useCallHistory';
import { makeCall, formatPhoneNumber } from '../utils/callUtils';
import { Contact, CallHistoryItem as CallHistoryItemType } from '../types';
import { gradients } from '../theme/theme';

interface DialerScreenProps {
  navigation: any;
}

// Dial Pad Tab Component
const DialPadTab = ({
  phoneNumber,
  setPhoneNumber,
  handleCall,
  callButtonScale,
  callButtonAnimatedStyle,
  theme,
  dimensions,
}: any) => {
  const { width, height } = dimensions;

  const handleDialPadPress = useCallback((value: string) => {
    setPhoneNumber((prev: string) => prev + value);
    Keyboard.dismiss();
  }, [setPhoneNumber]);

  const handleDelete = useCallback(() => {
    setPhoneNumber((prev: string) => prev.slice(0, -1));
  }, [setPhoneNumber]);

  // Dynamic styles
  const numberDisplayHeight = height * 0.15;
  const callButtonSize = width * 0.18;
  const callButtonRadius = callButtonSize / 2;

  return (
    <View style={styles.tabContent}>
      <View style={styles.fixedContent}>
        {/* Phone Number Display */}
        <View style={[styles.numberDisplayContainer, { height: numberDisplayHeight }]}>
          <Text
            style={[
              styles.phoneNumber,
              {
                color: phoneNumber ? theme.colors.onSurface : 'rgba(255,255,255,0.3)',
                fontSize: phoneNumber.length > 10 ? width * 0.08 : width * 0.1,
              },
            ]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {phoneNumber ? formatPhoneNumber(phoneNumber) : 'Enter Number'}
          </Text>
        </View>

        {/* Dial Pad */}
        <View style={styles.dialPadContainer}>
          <DialPad onPress={handleDialPadPress} onDelete={handleDelete} />
        </View>

        {/* Call Button */}
        <View style={styles.callButtonContainer}>
          <Animated.View style={callButtonAnimatedStyle}>
            <TouchableOpacity
              onPress={handleCall}
              disabled={!phoneNumber.trim()}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={phoneNumber.trim() ? gradients.primary : ['#333', '#444']}
                style={[
                  styles.callButton,
                  { width: callButtonSize, height: callButtonSize, borderRadius: callButtonRadius },
                  !phoneNumber.trim() && { opacity: 0.5 },
                ]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <MaterialCommunityIcons
                  name="phone"
                  size={callButtonSize * 0.45}
                  color="#FFF"
                />
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </View>
    </View>
  );
};

// Recent Tab Component
const RecentTab = ({
  searchQuery,
  setSearchQuery,
  filteredContacts,
  filteredHistory,
  handleContactPress,
  handleContactCall,
  handleHistoryCall,
  theme,
  contactsLoading,
  contactsError,
  refetchContacts,
  contactsCount,
}: any) => {
  return (
    <View style={styles.tabContent}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search contacts..."
        />
      </View>

      <ScrollView
        style={styles.recentScrollView}
        contentContainerStyle={styles.recentScrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Recent Calls Section */}
        {filteredHistory.length > 0 && (
          <View style={styles.section}>
            <Text variant="titleMedium" style={[styles.sectionTitle, { color: theme.colors.primary }]}>
              Recent Calls
            </Text>
            {filteredHistory.slice(0, 5).map((call: CallHistoryItemType) => (
              <CallHistoryItem
                key={call.id}
                call={call}
                onPress={() => { }}
                onCall={handleHistoryCall}
              />
            ))}
          </View>
        )}

        {/* Contacts Section */}
        {contactsLoading ? (
          <View style={styles.centerContent}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text variant="bodyMedium" style={[styles.loadingText, { color: theme.colors.onSurfaceVariant }]}>
              Loading contacts...
            </Text>
          </View>
        ) : contactsError ? (
          <Banner
            visible={true}
            actions={[
              {
                label: 'Retry',
                onPress: refetchContacts,
              },
            ]}
            icon="alert-circle"
            style={{ backgroundColor: 'transparent' }}
          >
            {contactsError}
          </Banner>
        ) : filteredContacts.length > 0 ? (
          <View style={styles.section}>
            <Text variant="titleMedium" style={[styles.sectionTitle, { color: theme.colors.primary }]}>
              {searchQuery ? `Results (${filteredContacts.length})` : 'Contacts'}
            </Text>
            {filteredContacts.map((contact: Contact) => (
              <ContactItem
                key={contact.id}
                contact={contact}
                onPress={handleContactPress}
                onCall={handleContactCall}
              />
            ))}
          </View>
        ) : searchQuery ? (
          <View style={styles.centerContent}>
            <MaterialCommunityIcons
              name="magnify"
              size={48}
              color={theme.colors.onSurfaceVariant}
            />
            <Text variant="bodyLarge" style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}>
              No results for "{searchQuery}"
            </Text>
          </View>
        ) : (
          <View style={styles.centerContent}>
            <MaterialCommunityIcons
              name="account-group-outline"
              size={48}
              color={theme.colors.onSurfaceVariant}
            />
            <Text variant="bodyLarge" style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}>
              No contacts found
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

import Constants from 'expo-constants';

export const DialerScreen: React.FC<DialerScreenProps> = ({ navigation }) => {
  const theme = useTheme();
  const layout = useWindowDimensions();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [index, setIndex] = useState(0);
  const [routes] = useState([
    { key: 'dialpad', title: 'Keypad' },
    { key: 'recent', title: 'Recent' },
  ]);

  const { contacts, loading: contactsLoading, error: contactsError, searchContacts, refetch: refetchContacts } = useContacts();
  const { history, addCall } = useCallHistory();
  const callButtonScale = useSharedValue(1);

  // Call Detection - DISABLED FOR EXPO GO STABILITY
  // Uncomment this block when running a Development Build

  useEffect(() => {
    let callDetector: any = null;

    const isExpoGo = Constants.appOwnership === 'expo';
    if (isExpoGo) {
      console.log('Call detection disabled in Expo Go');
      return;
    }

    try {
      // Dynamically require the module to prevent crashes in Expo Go
      const CallDetectorManager = require('react-native-call-detection').default;

      callDetector = new CallDetectorManager(
        (event: string, incomingNumber: string) => {
          console.log('Call Event:', event, incomingNumber);

          if (event === 'Disconnected') {
            // Call ended logic
          } else if (event === 'Connected' || event === 'Offhook' || event === 'Dialing') {
            // Call started/active
            // We already navigate on button press, so this confirms it
          } else if (event === 'Incoming') {
            navigation.navigate('InCall', {
              phoneNumber: incomingNumber,
              status: 'Incoming Call',
            });
          }
        },
        true, // readPhoneNumberAndroid
        () => { }, // permissionDenied callback
        {
          title: 'Phone State Permission',
          message: 'This app needs access to your phone state to react to calls',
        }
      );
    } catch (e) {
      console.warn('Call detection not available (requires Development Build):', e);
    }

    return () => {
      if (callDetector) {
        callDetector.dispose();
      }
    };
  }, [navigation]);


  const handleCall = useCallback(async () => {
    if (!phoneNumber.trim()) {
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    // Animate button press
    callButtonScale.value = withSequence(
      withTiming(0.8, { duration: 100 }),
      withSpring(1, { damping: 12, stiffness: 200 })
    );

    try {
      const cleanedNumber = phoneNumber.replace(/\D/g, '');

      // Navigate to InCall screen first for better UX
      navigation.navigate('InCall', {
        phoneNumber: cleanedNumber,
      });

      await makeCall(cleanedNumber);

      // Add to call history
      const callHistoryItem: CallHistoryItemType = {
        id: Date.now().toString(),
        phoneNumber: cleanedNumber,
        type: 'outgoing',
        timestamp: new Date(),
      };
      addCall(callHistoryItem);

      // Clear number after call
      setPhoneNumber('');
    } catch (error) {
      console.error('Error making call:', error);
    }
  }, [phoneNumber, callButtonScale, addCall, navigation]);

  const handleContactCall = useCallback(
    async (phoneNumber: string) => {
      try {
        // Find contact name if possible
        const contact = contacts.find(c => c.phoneNumbers.includes(phoneNumber));

        navigation.navigate('InCall', {
          phoneNumber,
          contactName: contact?.name,
          contactImage: contact?.imageUri,
        });

        await makeCall(phoneNumber);
        const callHistoryItem: CallHistoryItemType = {
          id: Date.now().toString(),
          phoneNumber,
          type: 'outgoing',
          timestamp: new Date(),
        };
        addCall(callHistoryItem);
      } catch (error) {
        console.error('Error making call:', error);
      }
    },
    [addCall, navigation, contacts]
  );

  const handleHistoryCall = useCallback(
    async (phoneNumber: string) => {
      try {
        // Find contact info from history or contacts
        const contact = contacts.find(c => c.phoneNumbers.some(n => n.replace(/\D/g, '') === phoneNumber.replace(/\D/g, '')));
        const historyItem = history.find(h => h.phoneNumber === phoneNumber);

        navigation.navigate('InCall', {
          phoneNumber,
          contactName: contact?.name || historyItem?.contactName,
        });

        await makeCall(phoneNumber);
        const callHistoryItem: CallHistoryItemType = {
          id: Date.now().toString(),
          phoneNumber,
          type: 'outgoing',
          timestamp: new Date(),
        };
        addCall(callHistoryItem);
      } catch (error) {
        console.error('Error making call:', error);
      }
    },
    [addCall, navigation, contacts, history]
  );

  const handleContactPress = useCallback(
    (contact: Contact) => {
      if (contact.phoneNumbers.length > 0) {
        setPhoneNumber(contact.phoneNumbers[0]);
        setIndex(0); // Switch to dial pad tab
      }
    },
    []
  );

  // Filter contacts and history based on search
  const filteredContacts = useMemo(() => {
    if (!searchQuery.trim()) {
      return contacts.filter((contact) => contact.phoneNumbers.length > 0).slice(0, 20);
    }
    const searched = searchContacts(searchQuery);
    return searched.filter((contact) => contact.phoneNumbers.length > 0);
  }, [contacts, searchQuery, searchContacts]);

  const filteredHistory = useMemo(() => {
    if (!searchQuery.trim()) {
      return history;
    }
    const lowerQuery = searchQuery.toLowerCase();
    return history.filter(
      (call) =>
        (call.contactName?.toLowerCase().includes(lowerQuery)) ||
        call.phoneNumber.replace(/\D/g, '').includes(lowerQuery.replace(/\D/g, ''))
    );
  }, [history, searchQuery]);

  const callButtonAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: callButtonScale.value }],
    };
  });

  const renderScene = useCallback(({ route }: any) => {
    switch (route.key) {
      case 'dialpad':
        return (
          <DialPadTab
            phoneNumber={phoneNumber}
            setPhoneNumber={setPhoneNumber}
            handleCall={handleCall}
            callButtonScale={callButtonScale}
            callButtonAnimatedStyle={callButtonAnimatedStyle}
            theme={theme}
            dimensions={layout}
          />
        );
      case 'recent':
        return (
          <RecentTab
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            filteredContacts={filteredContacts}
            filteredHistory={filteredHistory}
            handleContactPress={handleContactPress}
            handleContactCall={handleContactCall}
            handleHistoryCall={handleHistoryCall}
            theme={theme}
            contactsLoading={contactsLoading}
            contactsError={contactsError}
            refetchContacts={refetchContacts}
            contactsCount={contacts.length}
          />
        );
      default:
        return null;
    }
  }, [
    phoneNumber,
    setPhoneNumber,
    handleCall,
    callButtonScale,
    callButtonAnimatedStyle,
    theme,
    searchQuery,
    setSearchQuery,
    filteredContacts,
    filteredHistory,
    handleContactPress,
    handleContactCall,
    handleHistoryCall,
    contactsLoading,
    contactsError,
    refetchContacts,
    contacts.length,
    layout,
  ]);

  const renderTabBar = (props: any) => (
    <TabBar
      {...props}
      indicatorStyle={{ backgroundColor: theme.colors.primary, height: 3, borderRadius: 1.5 }}
      style={{ backgroundColor: 'transparent', elevation: 0, shadowOpacity: 0 }}
      labelStyle={{ fontWeight: '600', textTransform: 'none', fontSize: 16 }}
      activeColor={theme.colors.primary}
      inactiveColor={theme.colors.onSurfaceVariant}
      pressColor="transparent"
    />
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={gradients.dark}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.header}>
          <Text variant="headlineMedium" style={styles.headerTitle}>Qall</Text>
        </View>

        <TabView
          navigationState={{ index, routes }}
          renderScene={renderScene}
          onIndexChange={setIndex}
          initialLayout={{ width: layout.width }}
          renderTabBar={renderTabBar}
          style={styles.tabView}
        />
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  headerTitle: {
    fontWeight: '700',
    color: '#FFF',
    letterSpacing: 1,
  },
  tabView: {
    flex: 1,
  },
  tabContent: {
    flex: 1,
  },
  fixedContent: {
    flex: 1,
    justifyContent: 'space-between',
    paddingBottom: 20, // Space for bottom tab bar
  },
  numberDisplayContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  phoneNumber: {
    fontWeight: '300',
    textAlign: 'center',
    letterSpacing: 2,
  },
  dialPadContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 20,
  },
  callButtonContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    marginTop: 20,
  },
  callButton: {
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#00E5FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  recentScrollView: {
    flex: 1,
  },
  recentScrollContent: {
    paddingBottom: 100,
  },
  section: {
    marginTop: 16,
  },
  sectionTitle: {
    marginHorizontal: 16,
    marginBottom: 8,
    fontWeight: '600',
    fontSize: 14,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 48,
  },
  loadingText: {
    marginTop: 16,
  },
  emptyText: {
    marginTop: 16,
    textAlign: 'center',
  },
});
