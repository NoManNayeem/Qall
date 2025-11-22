export interface Contact {
  id: string;
  name: string;
  phoneNumbers: string[];
  imageUri?: string;
  emailAddresses?: string[];
}

export interface CallHistoryItem {
  id: string;
  phoneNumber: string;
  contactName?: string;
  type: 'incoming' | 'outgoing' | 'missed';
  duration?: number; // in seconds
  timestamp: Date;
  contactId?: string;
}

export interface DialPadButton {
  number: string;
  letters?: string;
}

export type CallType = 'incoming' | 'outgoing' | 'missed';

export interface GroupedCallHistory {
  title: string;
  data: CallHistoryItem[];
}

