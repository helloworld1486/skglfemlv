import {
  authenticateWithOptions,
  isSensorAvailable,
} from '@sbaiahmed1/react-native-biometrics';

export type FaceIdResult = 'success' | 'cancel' | 'unavailable';

export async function promptFaceId(): Promise<FaceIdResult> {
  try {
    const sensor = await isSensorAvailable();
    if (!sensor.available) {
      return 'unavailable';
    }

    const result = await authenticateWithOptions({
      title: 'Код для входу',
      subtitle: 'Підтвердіть особу',
      description: 'Використайте Face ID для входу',
      cancelLabel: 'Скасувати',
      disableDeviceFallback: true,
    });

    return result.success ? 'success' : 'cancel';
  } catch {
    return 'cancel';
  }
}
