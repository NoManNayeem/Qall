import React, { useState, useMemo } from 'react';
import {
  View,
  StyleSheet,
  SectionList,
  StatusBar,
} from 'react-native';
import {
  Text,
  useTheme,
  ActivityIndicator,
  Banner,
  Button,
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { ContactItem } from '../components/ContactItem';
import { SearchBar } from '../components/SearchBar';
import { useContacts } from '../hooks/useContacts';
import { useCallHistory } from '../hooks/useCallHistory';
import { makeCall } from '../utils/callUtils';
import { Contact, CallHistoryItem } from '../types';
import { gradients } from '../theme/theme';

interface ContactsScreenProps {
  navigation: any;
}

interface Section {
  title: string;
  data: Contact[];
}

export const ContactsScreen: React.FC<ContactsScreenProps> = ({ navigation }) => {
  const theme = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const { contacts, loading, error, refetch, searchContacts } = useContacts();
  const { addCall } = useCallHistory();

  const handleContactPress = (contact: Contact) => {
    // Navigate to contact detail if needed
  };

  const handleCall = async (phoneNumber: string) => {
    try {
      await makeCall(phoneNumber);
      const callHistoryItem: CallHistoryItem = {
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

  const filteredContacts = useMemo(() => {
    if (!searchQuery.trim()) {
      return contacts;
    }
    return searchContacts(searchQuery);
  }, [contacts, searchQuery, searchContacts]);

  const groupedContacts = useMemo(() => {
    const groups: { [key: string]: Contact[] } = {};

    filteredContacts.forEach((contact) => {
      const firstLetter = contact.name.charAt(0).toUpperCase();
      const key = /[A-Z]/.test(firstLetter) ? firstLetter : '#';

      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(contact);
    });

    return Object.keys(groups)
      .sort()
      .map((key) => ({
        title: key,
        data: groups[key].sort((a, b) => a.name.localeCompare(b.name)),
      }));
  }, [filteredContacts]);

  const renderItem = ({ item }: { item: Contact }) => (
    <ContactItem
      contact={item}
      onPress={handleContactPress}
      onCall={handleCall}
    />
  );

  const renderSectionHeader = ({ section }: { section: Section }) => (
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
              Loading contacts...
            </Text>
          </View>
        </LinearGradient>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={gradients.dark}
          style={styles.gradient}
        >
          <View style={styles.header}>
            <Text variant="headlineMedium" style={styles.headerTitle}>Contacts</Text>
          </View>
          <Banner
            visible={true}
            actions={[
              {
                label: 'Retry',
                onPress: refetch,
              },
            ]}
            icon="alert-circle"
            style={{ backgroundColor: 'transparent' }}
          >
            {error}
          </Banner>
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
          <Text variant="headlineMedium" style={styles.headerTitle}>Contacts</Text>
        </View>

        <View style={styles.searchContainer}>
          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search contacts..."
          />
        </View>

        {filteredContacts.length === 0 ? (
          <View style={[styles.centerContent, styles.emptyContainer]}>
            <Text variant="bodyLarge" style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}>
              {searchQuery ? 'No contacts found' : 'No contacts available'}
            </Text>
            {!searchQuery && (
              <Button mode="contained" onPress={refetch} style={styles.retryButton}>
                Refresh
              </Button>
            )}
          </View>
        ) : (
          <SectionList
            sections={groupedContacts}
            renderItem={renderItem}
            renderSectionHeader={renderSectionHeader}
            keyExtractor={(item) => item.id}
            stickySectionHeadersEnabled={true}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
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
  },
  headerTitle: {
    fontWeight: '700',
    color: '#FFF',
    letterSpacing: 1,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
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
    marginBottom: 16,
  },
  retryButton: {
    marginTop: 8,
  },
});

