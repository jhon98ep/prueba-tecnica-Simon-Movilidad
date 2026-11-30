import { StyleSheet, Text, View } from 'react-native';
import type { AlertaCombustible as Alerta } from '../types';

export function TarjetaAlerta({ alerta }: { alerta: Alerta }) {
    const critica = alerta.horasAutonomia < 0.5;
    return (
        <View style={[estilos.alerta, critica ? estilos.critica : estilos.alta]}>
            <Text style={estilos.titulo}>⚠ {alerta.vehiculoId}</Text>
            <Text style={estilos.mensaje}>{alerta.mensaje}</Text>
            <Text style={estilos.detalle}>
                Autonomia: {alerta.horasAutonomia.toFixed(2)} h — Nivel: {alerta.nivelCombustible.toFixed(1)} L
            </Text>
        </View>
    );
}

const estilos = StyleSheet.create({
    alerta: { padding: 12, borderRadius: 8, marginBottom: 8 },
    critica: { backgroundColor: '#b91c1c' },
    alta: { backgroundColor: '#dc2626' },
    titulo: { color: 'white', fontWeight: '700', fontSize: 15 },
    mensaje: { color: 'white', marginTop: 4, fontSize: 13 },
    detalle: { color: '#fecaca', marginTop: 4, fontSize: 11 },
});