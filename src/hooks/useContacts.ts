import { useState, useEffect, useCallback, useRef } from 'react';
import * as Contacts from 'expo-contacts';
import { Contact } from '../types';
import { usePermissions } from './usePermissions';

export const useContacts = () => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { permissions, requestContactsPermission } = usePermissions();
  const hasFetchedRef = useRef(false);

  const fetchContacts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data } = await Contacts.getContactsAsync({
        fields: [
          Contacts.Fields.Name,
          Contacts.Fields.PhoneNumbers,
          Contacts.Fields.Image,
          Contacts.Fields.Emails,
        ],
        pageSize: 1000, // Limit initial load for better performance
      });

      const formattedContacts: Contact[] = data
        .filter((contact) => contact.phoneNumbers && contact.phoneNumbers.length > 0)
        .map((contact) => {
          // Handle image - expo-contacts returns image as an object with uri property
          let imageUri: string | undefined;
          if (contact.image && typeof contact.image === 'object' && 'uri' in contact.image) {
            imageUri = contact.image.uri;
          }

          return {
            id: contact.id,
            name: contact.name || 'Unknown',
            phoneNumbers: (contact.phoneNumbers?.map((p) => p.number).filter((n): n is string => !!n) || []),
            imageUri,
            emailAddresses: (contact.emails?.map((e) => e.email).filter((e): e is string => !!e) || []),
          };
        })
        .sort((a, b) => a.name.localeCompare(b.name));

      setContacts(formattedContacts);
    } catch (err) {
      console.error('Error fetching contacts:', err);
      setError('Failed to load contacts');
    } finally {
      setLoading(false);
    }
  }, []); // No dependencies - this function doesn't depend on changing values

  useEffect(() => {
    // Only run when permissions are loaded and we haven't fetched yet
    if (permissions.loading) {
      return; // Wait for permissions to be checked
    }

    // Prevent multiple fetches
    if (hasFetchedRef.current && permissions.contacts) {
      return;
    }

    if (permissions.contacts) {
      // Permission granted, fetch contacts
      hasFetchedRef.current = true;
      fetchContacts();
    } else {
      // Permission not granted, set loading to false
      setLoading(false);
      setError('Contacts permission required');
      hasFetchedRef.current = false; // Reset so we can retry if permission is granted later
    }
  }, [permissions.contacts, permissions.loading, fetchContacts]);

  const searchContacts = useCallback(
    (query: string): Contact[] => {
      if (!query.trim()) {
        return contacts;
      }

      const normalizedQuery = query.toLowerCase().replace(/\s/g, ''); // Remove spaces for better matching

      const filtered = contacts.filter((contact) => {
        const name = contact.name?.toLowerCase() || '';
        const phoneNumbers = contact.phoneNumbers || [];

        // 1. Direct Name Match (Text Search)
        if (name.includes(normalizedQuery)) return true;

        // 2. Phone Number Match
        const hasNumberMatch = phoneNumbers.some((phone) => {
          const digits = phone.replace(/\D/g, '');
          return digits.includes(normalizedQuery);
        });
        if (hasNumberMatch) return true;

        // 3. T9 Match (Name via Numbers)
        // Convert name to T9 numbers and check if query matches
        // e.g. "JOHN" -> "5646"
        if (/^\d+$/.test(normalizedQuery)) {
          const t9Name = name.split('').map(char => {
            const code = char.charCodeAt(0);
            if (code >= 97 && code <= 99) return '2'; // a-c
            if (code >= 100 && code <= 102) return '3'; // d-f
            if (code >= 103 && code <= 105) return '4'; // g-i
            if (code >= 106 && code <= 108) return '5'; // j-l
            if (code >= 109 && code <= 111) return '6'; // m-o
            if (code >= 112 && code <= 115) return '7'; // p-s
            if (code >= 116 && code <= 118) return '8'; // t-v
            if (code >= 119 && code <= 122) return '9'; // w-z
            return '';
          }).join('');

          if (t9Name.includes(normalizedQuery)) return true;
        }

        return false;
      });
      return filtered;
    },
    [contacts]
  );

  const refetch = useCallback(async () => {
    hasFetchedRef.current = false; // Reset flag to allow refetch
    await fetchContacts();
  }, [fetchContacts]);

  return {
    contacts,
    loading,
    error,
    refetch,
    searchContacts,
  };
};
