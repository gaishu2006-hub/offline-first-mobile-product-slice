// Development API address: use the computer's current LAN IPv4 address.
// The Android phone and computer must be connected to the same Wi-Fi network.
// Update this value if the computer's IPv4 address changes.
const API_BASE_URL = 'http://10.122.238.243:3000';

export async function syncRecords(records) {
  if (!Array.isArray(records)) {
    throw new Error('Records must be provided as an array.');
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(`${API_BASE_URL}/records/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ records }),
      signal: controller.signal
    });

    const responseBody = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(responseBody.message || `Backend request failed (HTTP ${response.status}).`);
    }
    return responseBody;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('The backend request timed out. Please retry.');
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}
