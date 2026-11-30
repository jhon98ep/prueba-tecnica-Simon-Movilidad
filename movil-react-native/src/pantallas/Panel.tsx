import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { useAutenticacion } from '../context/AutenticacionContexto';
import { useSensores } from '../hooks/useSensores';
import { TarjetaLectura } from '../componentes/TarjetaLectura';
import { TarjetaAlerta } from '../componentes/AlertaCombustible';
import type { LecturaSensor } from '../types';

function ultimasPorVehiculo(lecturas: LecturaSensor[]): LecturaSensor[] {
    const mapa = new Map<string, LecturaSensor>();
    for (const l of lecturas) {
        if (!mapa.has(l.vehiculoId)) mapa.set(l.vehiculoId, l);
    }
    return Array.from(mapa.values());
}

export function PantallaPanel() {
    const { token, rol, cerrarSesion } = useAutenticacion();
    const esAdmin = rol === 'admin';
    const { lecturas, alertas, cargando, error, recargar, usandoCache } = useSensores(token, esAdmin);

    const marcadores = ultimasPorVehiculo(lecturas);
    const centro = marcadores.length > 0
        ? { latitude: marcadores[0].latitud, longitude: marcadores[0].longitud }
        : { latitude: -12.0464, longitude: -77.0428 };

    return (
        <View style={estilos.contenedor}>
            <View style={estilos.encabezado}>
                <View>
                    <Text style={estilos.titulo}>Monitoreo</Text>
                    <Text style={estilos.subtitulo}>Rol: {rol}</Text>
                </View>
                <View style={estilos.acciones}>
                    <Pressable style={estilos.botonSecundario} onPress={recargar}>
                        <Text style={estilos.textoBotonSecundario}>Recargar</Text>
                    </Pressable>
                    <Pressable style={estilos.botonSecundario} onPress={cerrarSesion}>
                        <Text style={estilos.textoBotonSecundario}>Salir</Text>
                    </Pressable>
                </View>
            </View>

            {usandoCache && (
                <View style={estilos.avisoCache}>
                    <Text style={estilos.textoCache}>Mostrando datos en cache local</Text>
                </View>
            )}

            <View style={estilos.mapa}>
                <MapView style={estilos.mapaInterior} initialRegion={{
                    latitude: centro.latitude,
                    longitude: centro.longitude,
                    latitudeDelta: 0.05,
                    longitudeDelta: 0.05,
                }}>
                    {marcadores.map((m) => (
                        <Marker
                            key={m.vehiculoId}
                            coordinate={{ latitude: m.latitud, longitude: m.longitud }}
                            title={m.vehiculoId}
                            description={`${m.velocidad.toFixed(1)} km/h — ${m.combustible.toFixed(1)} L`}
                        />
                    ))}
                </MapView>
            </View>

            <FlatList
                data={lecturas}
                keyExtractor={(item) => String(item.id)}
                renderItem={({ item }) => <TarjetaLectura lectura={item} />}
                ListHeaderComponent={
                    <>
                        {esAdmin && alertas.length > 0 && (
                            <View style={estilos.seccionAlertas}>
                                <Text style={estilos.seccionTitulo}>Alertas criticas</Text>
                                {alertas.map((alerta, indice) => (
                                    <TarjetaAlerta key={`${alerta.vehiculoId}-${indice}`} alerta={alerta} />
                                ))}
                            </View>
                        )}
                        <Text style={estilos.seccionTitulo}>Lecturas recientes</Text>
                        {cargando && <Text style={estilos.textoInfo}>Cargando…</Text>}
                        {error && <Text style={estilos.textoError}>{error}</Text>}
                        {!cargando && lecturas.length === 0 && <Text style={estilos.textoInfo}>Sin lecturas aun</Text>}
                    </>
                }
            />
        </View>
    );
}

const estilos = StyleSheet.create({
    contenedor: { flex: 1, backgroundColor: '#0f172a', padding: 16 },
    encabezado: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    titulo: { color: '#e2e8f0', fontSize: 22, fontWeight: '700' },
    subtitulo: { color: '#94a3b8', fontSize: 12, marginTop: 2 },
    acciones: { flexDirection: 'row', gap: 8 },
    botonSecundario: { backgroundColor: '#1e293b', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 6, borderWidth: 1, borderColor: '#334155' },
    textoBotonSecundario: { color: '#e2e8f0', fontSize: 12, fontWeight: '600' },
    avisoCache: { backgroundColor: '#78350f', padding: 8, borderRadius: 6, marginBottom: 12 },
    textoCache: { color: '#fcd34d', fontSize: 12, textAlign: 'center' },
    mapa: { height: 220, borderRadius: 8, overflow: 'hidden', marginBottom: 12, borderWidth: 1, borderColor: '#334155' },
    seccionAlertas: { marginBottom: 12 },
    seccionTitulo: { color: '#e2e8f0', fontSize: 16, fontWeight: '700', marginBottom: 8 },
    textoInfo: { color: '#94a3b8', textAlign: 'center', marginTop: 8 },
    textoError: { color: '#f87171', textAlign: 'center', marginTop: 8 },
    mapaInterior: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
});