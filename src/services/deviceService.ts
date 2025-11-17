import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Device from 'expo-device';

const DEVICE_ID_KEY = 'baja_craps_device_id';
const DEVICE_NAME_KEY = 'baja_craps_device_name';

/**
 * Generate a UUID v4
 */
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Get or create a unique device ID
 * This ID persists across app restarts
 */
export async function getDeviceId(): Promise<string> {
  try {
    // Check if we already have a device ID
    let deviceId = await AsyncStorage.getItem(DEVICE_ID_KEY);
    
    if (!deviceId) {
      // Generate new UUID
      deviceId = generateUUID();
      await AsyncStorage.setItem(DEVICE_ID_KEY, deviceId);
      console.log('Generated new device ID:', deviceId);
    }
    
    return deviceId;
  } catch (error) {
    console.error('Error getting device ID:', error);
    // Fallback to a temporary ID if storage fails
    return generateUUID();
  }
}

/**
 * Get or create a device name
 * Uses the device's actual name if available, otherwise prompts user
 */
export async function getDeviceName(): Promise<string> {
  try {
    // Check if we have a saved device name
    let deviceName = await AsyncStorage.getItem(DEVICE_NAME_KEY);
    
    if (!deviceName) {
      // Try to get the actual device name
      deviceName = Device.deviceName || 'Unknown Device';
      await AsyncStorage.setItem(DEVICE_NAME_KEY, deviceName);
    }
    
    return deviceName;
  } catch (error) {
    console.error('Error getting device name:', error);
    return 'Unknown Device';
  }
}

/**
 * Set a custom device name
 */
export async function setDeviceName(name: string): Promise<void> {
  try {
    await AsyncStorage.setItem(DEVICE_NAME_KEY, name);
  } catch (error) {
    console.error('Error setting device name:', error);
  }
}

/**
 * Get device info for debugging
 */
export async function getDeviceInfo() {
  const deviceId = await getDeviceId();
  const deviceName = await getDeviceName();
  
  return {
    id: deviceId,
    name: deviceName,
    modelName: Device.modelName,
    osName: Device.osName,
    osVersion: Device.osVersion,
    brand: Device.brand,
  };
}

