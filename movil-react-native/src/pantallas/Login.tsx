import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAutenticacion } from '../context/AutenticacionContexto';
import type { Rol } from '../types';

export function PantallaLogin() {
    const { iniciarSesion, registrarse } = useAutenticacion();
    const [correo, setCorreo] = useState('');
    const [contrasena, setContrasena] = useState('');
    const [rol, setRol] = useState<Rol>('operador');
    const [modoRegistro, setModoRegistro] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [cargando, setCargando] = useState(false);

    const enviar = async () => {
        setCargando(true);
        setError(null);
        try {
            if (modoRegistro) await registrarse(correo, contrasena, rol);
            else await iniciarSesion(correo, contrasena);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error');
        } finally {
            setCargando(false);
        }
    };

    return (
        <View style={estilos.contenedor}>
            <Text style={estilos.titulo}>{modoRegistro ? 'Crear cuenta' : 'Iniciar sesion'}</Text>

            <Text style={estilos.etiqueta}>Correo</Text>
            <TextInput
                style={estilos.entrada}
                value={correo}
                onChangeText={setCorreo}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="correo@ejemplo.com"
                placeholderTextColor="#64748b"
            />

            <Text style={estilos.etiqueta}>Contrasena</Text>
            <TextInput
                style={estilos.entrada}
                value={contrasena}
                onChangeText={setContrasena}
                secureTextEntry
                placeholder="minimo 6 caracteres"
                placeholderTextColor="#64748b"
            />

            {modoRegistro && (
                <>
                    <Text style={estilos.etiqueta}>Rol</Text>
                    <View style={estilos.filaRoles}>
                        <Pressable
                            style={[estilos.botonRol, rol === 'operador' && estilos.botonRolActivo]}
                            onPress={() => setRol('operador')}
                        >
                            <Text style={estilos.textoBotonRol}>Operador</Text>
                        </Pressable>
                        <Pressable
                            style={[estilos.botonRol, rol === 'admin' && estilos.botonRolActivo]}
                            onPress={() => setRol('admin')}
                        >
                            <Text style={estilos.textoBotonRol}>Administrador</Text>
                        </Pressable>
                    </View>
                </>
            )}

            {error && <Text style={estilos.error}>{error}</Text>}

            <Pressable style={estilos.boton} onPress={enviar} disabled={cargando}>
                {cargando ? (
                    <ActivityIndicator color="white" />
                ) : (
                    <Text style={estilos.textoBoton}>{modoRegistro ? 'Registrarse' : 'Entrar'}</Text>
                )}
            </Pressable>

            <Pressable onPress={() => setModoRegistro(!modoRegistro)}>
                <Text style={estilos.enlace}>
                    {modoRegistro ? 'Ya tengo cuenta' : 'Crear cuenta nueva'}
                </Text>
            </Pressable>
        </View>
    );
}

const estilos = StyleSheet.create({
    contenedor: { flex: 1, backgroundColor: '#0f172a', padding: 24, justifyContent: 'center' },
    titulo: { color: '#e2e8f0', fontSize: 26, fontWeight: '700', marginBottom: 24, textAlign: 'center' },
    etiqueta: { color: '#94a3b8', marginTop: 12, marginBottom: 4 },
    entrada: { backgroundColor: '#1e293b', color: '#e2e8f0', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#334155' },
    filaRoles: { flexDirection: 'row', gap: 8 },
    botonRol: { flex: 1, padding: 10, borderRadius: 8, backgroundColor: '#1e293b', borderWidth: 1, borderColor: '#334155', alignItems: 'center' },
    botonRolActivo: { backgroundColor: '#3b82f6', borderColor: '#3b82f6' },
    textoBotonRol: { color: 'white', fontWeight: '600', fontSize: 13 },
    error: { color: '#f87171', marginTop: 12, textAlign: 'center' },
    boton: { backgroundColor: '#3b82f6', padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 24 },
    textoBoton: { color: 'white', fontWeight: '700' },
    enlace: { color: '#60a5fa', textAlign: 'center', marginTop: 16 },
});