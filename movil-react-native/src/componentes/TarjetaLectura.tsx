import { StyleSheet, Text, View } from 'react-native';
import type { LecturaSensor } from '../types';

export function TarjetaLectura({ lectura }: { lectura: LecturaSensor }) {
    return (
        <View style={estilos.tarjeta}>
            <View style={estilos.encabezado}>
                <Text style={estilos.titulo}>{lectura.vehiculoId}</Text>
                <Text style={estilos.fecha}>{new Date(lectura.creadoEn).toLocaleString()}</Text>
            </View>
            <View style={estilos.fila}>
                <Text style={estilos.etiqueta}>Velocidad</Text>
                <Text style={estilos.valor}>{lectura.velocidad.toFixed(1)} km/h</Text>
            </View>
            <View style={estilos.fila}>
                <Text style={estilos.etiqueta}>Combustible</Text>
                <Text style={estilos.valor}>{lectura.combustible.toFixed(1)} L</Text>
            </View>
            <View style={estilos.fila}>
                <Text style={estilos.etiqueta}>Temperatura</Text>
                <Text style={estilos.valor}>{lectura.temperatura.toFixed(1)} °C</Text>
            </View>
            <View style={estilos.fila}>
                <Text style={estilos.etiqueta}>Consumo</Text>
                <Text style={estilos.valor}>{lectura.consumoPromedio.toFixed(2)} L/h</Text>
            </View>
            <View style={estilos.fila}>
                <Text style={estilos.etiqueta}>Ubicacion</Text>
                <Text style={estilos.valor}>
                    {lectura.latitud.toFixed(4)}, {lectura.longitud.toFixed(4)}
                </Text>
            </View>
        </View>
    );
}

const estilos = StyleSheet.create({
    tarjeta: { backgroundColor: '#1e293b', padding: 12, borderRadius: 8, marginBottom: 12, borderWidth: 1, borderColor: '#334155' },
    encabezado: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
    titulo: { color: '#e2e8f0', fontWeight: '700', fontSize: 16 },
    fecha: { color: '#94a3b8', fontSize: 11 },
    fila: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
    etiqueta: { color: '#94a3b8', fontSize: 13 },
    valor: { color: '#e2e8f0', fontWeight: '600', fontSize: 13 },
});