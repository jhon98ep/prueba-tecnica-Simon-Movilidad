import type { LecturaSensor } from '../types';

export function TarjetaLectura({ lectura }: { lectura: LecturaSensor }) {
    return (
        <article className="tarjeta">
            <header>
                <h3>{lectura.vehiculoId}</h3>
                <time>{new Date(lectura.creadoEn).toLocaleString()}</time>
            </header>
            <dl>
                <div><dt>Velocidad</dt><dd>{lectura.velocidad.toFixed(1)} km/h</dd></div>
                <div><dt>Combustible</dt><dd>{lectura.combustible.toFixed(1)} L</dd></div>
                <div><dt>Temperatura</dt><dd>{lectura.temperatura.toFixed(1)} °C</dd></div>
                <div><dt>Consumo</dt><dd>{lectura.consumoPromedio.toFixed(2)} L/h</dd></div>
                <div><dt>Ubicación</dt><dd>{lectura.latitud.toFixed(4)}, {lectura.longitud.toFixed(4)}</dd></div>
            </dl>
        </article>
    );
}