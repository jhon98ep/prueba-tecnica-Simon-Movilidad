import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Icon } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { LecturaSensor } from '../types';

const iconoVehiculo = new Icon({
    iconUrl: 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/images/marker-icon.png',
    iconRetinaUrl: 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    shadowUrl: 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
});

export function MapaVehiculos({ lecturas }: { lecturas: LecturaSensor[] }) {
    const ultimasPorVehiculo = new Map<string, LecturaSensor>();
    for (const l of lecturas) {
        if (!ultimasPorVehiculo.has(l.vehiculoId)) ultimasPorVehiculo.set(l.vehiculoId, l);
    }
    const marcadores = Array.from(ultimasPorVehiculo.values());

    const centro: [number, number] = marcadores.length > 0
        ? [marcadores[0].latitud, marcadores[0].longitud]
        : [-12.0464, -77.0428];

    return (
        <MapContainer center={centro} zoom={12} style={{ height: 400, borderRadius: 8 }}>
            <TileLayer
                attribution='&copy; OpenStreetMap'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {marcadores.map((m) => (
                <Marker key={m.vehiculoId} position={[m.latitud, m.longitud]} icon={iconoVehiculo}>
                    <Popup>
                        <strong>{m.vehiculoId}</strong><br />
                        Velocidad: {m.velocidad.toFixed(1)} km/h<br />
                        Combustible: {m.combustible.toFixed(1)} L<br />
                        Temperatura: {m.temperatura.toFixed(1)} °C
                    </Popup>
                </Marker>
            ))}
        </MapContainer>
    );
}