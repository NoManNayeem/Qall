import React from 'react';
import { StyleSheet } from 'react-native';
import { Searchbar, useTheme } from 'react-native-paper';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChangeText,
  placeholder = 'Search...',
}) => {
  const theme = useTheme();

  return (
    <Searchbar
      placeholder={placeholder}
      onChangeText={onChangeText}
      value={value}
      style={[
        styles.searchbar,
        {
          backgroundColor: theme.colors.surfaceVariant,
          borderColor: 'rgba(255,255,255,0.1)',
          borderWidth: 1,
        },
      ]}
      inputStyle={[styles.input, { color: theme.colors.onSurface }]}
      placeholderTextColor={theme.colors.onSurfaceVariant}
      iconColor={theme.colors.onSurfaceVariant}
      elevation={0}
    />
  );
};

const styles = StyleSheet.create({
  searchbar: {
    marginHorizontal: 0, // Controlled by parent
    marginVertical: 0,
    borderRadius: 12,
    height: 48,
  },
  input: {
    fontSize: 16,
    minHeight: 0, // Fix for some Android alignment issues
  },
});

