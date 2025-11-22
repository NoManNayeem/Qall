import AsyncStorage from '@react-native-async-storage/async-storage';
import { CallHistoryItem } from '../types';

const CALL_HISTORY_KEY = '@qall:call_history';

/**
 * Save call history to storage
 */
export const saveCallHistory = async (history: CallHistoryItem[]): Promise<void> => {
  try {
    const jsonValue = JSON.stringify(history);
    await AsyncStorage.setItem(CALL_HISTORY_KEY, jsonValue);
  } catch (error) {
    console.error('Error saving call history:', error);
    throw error;
  }
};

/**
 * Load call history from storage
 */
export const loadCallHistory = async (): Promise<CallHistoryItem[]> => {
  try {
    const jsonValue = await AsyncStorage.getItem(CALL_HISTORY_KEY);
    if (jsonValue != null) {
      const history = JSON.parse(jsonValue);
      // Convert timestamp strings back to Date objects
      return history.map((item: any) => ({
        ...item,
        timestamp: new Date(item.timestamp),
      }));
    }
    return [];
  } catch (error) {
    console.error('Error loading call history:', error);
    return [];
  }
};

/**
 * Add a call to history
 */
export const addCallToHistory = async (call: CallHistoryItem): Promise<void> => {
  try {
    const history = await loadCallHistory();
    const updatedHistory = [call, ...history];
    await saveCallHistory(updatedHistory);
  } catch (error) {
    console.error('Error adding call to history:', error);
    throw error;
  }
};

