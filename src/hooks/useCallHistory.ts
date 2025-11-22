import { useState, useEffect, useCallback } from 'react';
import { CallHistoryItem, GroupedCallHistory } from '../types';
import { loadCallHistory, addCallToHistory, saveCallHistory } from '../utils/storage';
import { groupCallHistoryByDate } from '../utils/callUtils';

export const useCallHistory = () => {
  const [history, setHistory] = useState<CallHistoryItem[]>([]);
  const [groupedHistory, setGroupedHistory] = useState<GroupedCallHistory[]>([]);
  const [loading, setLoading] = useState(true);

  const loadHistory = useCallback(async () => {
    try {
      setLoading(true);
      const loadedHistory = await loadCallHistory();
      setHistory(loadedHistory);
      setGroupedHistory(groupCallHistoryByDate(loadedHistory));
    } catch (error) {
      console.error('Error loading call history:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const addCall = useCallback(
    async (call: CallHistoryItem) => {
      try {
        await addCallToHistory(call);
        const updatedHistory = [call, ...history];
        setHistory(updatedHistory);
        setGroupedHistory(groupCallHistoryByDate(updatedHistory));
      } catch (error) {
        console.error('Error adding call to history:', error);
      }
    },
    [history]
  );

  const clearHistory = useCallback(async () => {
    try {
      await saveCallHistory([]);
      setHistory([]);
      setGroupedHistory([]);
    } catch (error) {
      console.error('Error clearing history:', error);
    }
  }, []);

  const deleteCall = useCallback(
    async (callId: string) => {
      try {
        const updatedHistory = history.filter((call) => call.id !== callId);
        await saveCallHistory(updatedHistory);
        setHistory(updatedHistory);
        setGroupedHistory(groupCallHistoryByDate(updatedHistory));
      } catch (error) {
        console.error('Error deleting call:', error);
      }
    },
    [history]
  );

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  return {
    history,
    groupedHistory,
    loading,
    addCall,
    clearHistory,
    deleteCall,
    refetch: loadHistory,
  };
};

