import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
    }),
});

export async function registrarParaNotificaciones(): Promise<string | null> {
    if (!Device.isDevice) return null;

    const { status: estadoExistente } = await Notifications.getPermissionsAsync();
    let estado = estadoExistente;

    if (estado !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        estado = status;
    }

    if (estado !== 'granted') return null;

    if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('alertas', {
            name: 'Alertas de combustible',
            importance: Notifications.AndroidImportance.HIGH,
        });
    }

    const token = (await Notifications.getExpoPushTokenAsync()).data;
    return token;
}

export function mostrarAlertaLocal(titulo: string, cuerpo: string) {
    Notifications.scheduleNotificationAsync({
        content: { title: titulo, body: cuerpo, sound: true },
        trigger: null,
    });
}