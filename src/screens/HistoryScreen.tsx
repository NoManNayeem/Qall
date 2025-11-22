import React, { useState, useMemo } from 'react';
import {
  View,
  StyleSheet,
  SectionList,
  RefreshControl,
  StatusBar,
} from 'react-native';
import {
  Text,
  useTheme,
  ActivityIndicator,
  Menu,
  IconButton,
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { CallHistoryItem } from '../components/CallHistoryItem';
import { useCallHistory } from '../hooks/useCallHistory';
import { useContacts } from '../hooks/useContacts';
import { makeCall } from '../utils/callUtils';
import { CallHistoryItem as CallHistoryItemType, GroupedCallHistory } from '../types';
import { gradients } from '../theme/theme';

interface HistoryScreenProps {
  navigation: any;
}

export const HistoryScreen: React.FC<HistoryScreenProps> = ({ navigation }) => {
  const theme = useTheme();
  const [menuVisible, setMenuVisible] = useState(false);
  const { groupedHistory, loading, addCall, clearHistory, deleteCall, refetch } =
    useCallHistory();
  const { contacts } = useContacts();

  // Match contacts with call history
  const enrichedHistory = useMemo(() => {
    return groupedHistory.map((group) => ({
      ...group,
      data: group.data.map((call) => {
        if (call.contactName) {
          return call;
        }
        // Find matching contact by phone number
        const matchingContact = contacts.find((contact) =>
          contact.phoneNumbers.some(
            (phone) =>
              phone.replace(/\D/g, '') === call.phoneNumber.replace(/\D/g, '')
          )
        );
        return {
          ...call,
          contactName: matchingContact?.name,
          contactId: matchingContact?.id,
        };
      }),
    }));
  }, [groupedHistory, contacts]);

  const handleCallPress = (call: CallHistoryItemType) => {
    // Navigate to call details if needed
  };

  const handleCall = async (phoneNumber: string) => {
    try {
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
  };

  const handleClearHistory = () => {
    clearHistory();
    setMenuVisible(false);
  };

  const renderItem = ({ item }: { item: CallHistoryItemType }) => (
    <CallHistoryItem
      call={item}
      onPress={() => handleCall(item.phoneNumber)}
      onCall={() => handleCall(item.phoneNumber)}
    />
  );

  const renderSectionHeader = ({ section }: { section: GroupedCallHistory }) => (
    <View style={styles.sectionHeader}>
      <LinearGradient
        colors={['rgba(255,255,255,0.1)', 'rgba(255,255,255,0.05)']}
        style={styles.sectionHeaderGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <Text
          variant="labelLarge"
          style={[styles.sectionTitle, { color: theme.colors.primary }]}
        >
          {section.title}
        </Text>
      </LinearGradient>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={gradients.dark}
          style={styles.gradient}
        >
          <View style={styles.centerContent}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text variant="bodyMedium" style={[styles.loadingText, { color: theme.colors.onSurfaceVariant }]}>
              Loading call history...
            </Text>
          </View>
        </LinearGradient>
      </View>
    );
  }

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
          <Text variant="headlineMedium" style={styles.headerTitle}>Recents</Text>
          <Menu
            visible={menuVisible}
            onDismiss={() => setMenuVisible(false)}
            anchor={
              <IconButton
                icon="dots-vertical"
                iconColor="#FFF"
                onPress={() => setMenuVisible(true)}
              />
            }
          >
            <Menu.Item
              onPress={handleClearHistory}
              title="Clear History"
              leadingIcon="delete-outline"
            />
          </Menu>
        </View>

        {enrichedHistory.length === 0 ? (
          <View style={[styles.centerContent, styles.emptyContainer]}>
            <Text variant="bodyLarge" style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}>
              No call history
            </Text>
            <Text variant="bodyMedium" style={[styles.emptySubtext, { color: theme.colors.onSurfaceVariant }]}>
              Your call history will appear here
            </Text>
          </View>
        ) : (
          <SectionList
            sections={enrichedHistory}
            renderItem={renderItem}
            renderSectionHeader={renderSectionHeader}
            keyExtractor={(item) => item.id}
            stickySectionHeadersEnabled={true}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={loading}
                onRefresh={refetch}
                tintColor={theme.colors.primary}
              />
            }
          />
        )}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontWeight: '700',
    color: '#FFF',
    letterSpacing: 1,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
  },
  listContent: {
    paddingBottom: 100,
  },
  sectionHeader: {
    marginBottom: 4,
  },
  sectionHeaderGradient: {
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  sectionTitle: {
    fontWeight: '700',
  },
  emptyContainer: {
    padding: 32,
  },
  emptyText: {
    textAlign: 'center',
    fontWeight: '600',
    marginBottom: 8,
  },
  emptySubtext: {
    textAlign: 'center',
    opacity: 0.7,
  },
});

