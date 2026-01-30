export interface ReceiptItem {
  id: string;
  description: string;
  quantity: number;
  cost: number;
}

export interface ClientInfo {
  name: string;
  email: string;
  address: string;
  city: string;
  zip: string;
}

export interface ReceiptData {
  invoiceNumber: string;
  date: string;
  client: ClientInfo;
  items: ReceiptItem[];
  signatureDataUrl: string | null;
  notes: string;
}

export enum SendingStatus {
  IDLE = 'IDLE',
  SENDING = 'SENDING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}