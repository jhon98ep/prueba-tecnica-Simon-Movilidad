import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, View } from 'react-native';
import { useAutenticacion } from '../context/AutenticacionContexto';
import { PantallaLogin } from '../pantallas/Login';
import { PantallaPanel } from '../pantallas/Panel';

const Pila = createNativeStackNavigator();

export function Navegacion() {
    const { autenticado, cargandoInicial } = useAutenticacion();

    if (cargandoInicial) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', backgroundColor: '#0f172a' }}>
                <ActivityIndicator color="#3b82f6" size="large" />
            </View>
        );
    }

    return (
        <NavigationContainer>
            <Pila.Navigator screenOptions={{ headerShown: false }}>
                {autenticado ? (
                    <Pila.Screen name="Panel" component={PantallaPanel} />
                ) : (
                    <Pila.Screen name="Login" component={PantallaLogin} />
                )}
            </Pila.Navigator>
        </NavigationContainer>
    );
}