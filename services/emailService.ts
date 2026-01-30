import { ReceiptData } from '../types';

const BACKEND_URL = 'http://localhost:3002';

export const sendReceiptEmail = async (data: ReceiptData): Promise<boolean> => {
  try {
    const response = await fetch(`${BACKEND_URL}/api/send-email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        receiptData: data
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Server error: ${response.status}`);
    }

    const result = await response.json();
    return result.success;
  } catch (error) {
    console.error("Email sending failed:", error);
    throw error;
  }
};