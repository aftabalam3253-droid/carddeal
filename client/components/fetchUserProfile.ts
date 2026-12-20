// components/fetchUserProfile.ts

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export async function fetchAndFillUserProfile(setFormData: Function) {
  try {
    // 1. LocalStorage se user nikalna
    const storedUser = localStorage.getItem('user');
    const user = storedUser ? JSON.parse(storedUser) : null;
    const userId = user?.id || user?._id || user?.userId;

    if (!userId) {
      console.warn("No active User ID found in storage.");
      return;
    }

    // 2. Backend API call karna (jo aapne auth.controller.ts me banaya hai)
    const response = await fetch(`${API_URL}/api/auth/profile/${userId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      //credentials: 'include',
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch profile: ${response.statusText}`);
    }

    const data = await response.json();

    // 3. Form data ko update/pre-fill karna
    if (data) {
      setFormData((prev: any) => ({
        ...prev,
        whatsapp_no: data.whatsapp_no || '',
        payout_type: data.payout_type || 'upi',
        upi_id: data.upi_id || '',
        upi_name: data.upi_name || '',
        bank_acc_no: data.bank_acc_no || '',
        ifsc_code: data.ifsc_code || '',
        bank_holder_name: data.bank_holder_name || '',
      }));
    }
  } catch (err) {
    console.error('Error fetching user profile:', err);
  }
}