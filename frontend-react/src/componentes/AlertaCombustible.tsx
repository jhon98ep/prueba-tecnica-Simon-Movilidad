import type { AlertaCombustible as Alerta } from '../types';

function nivelSeveridad(horas: number): 'critica' | 'alta' {
    return horas < 0.5 ? 'critica' : 'alta';
}

export function TarjetaAlerta({ alerta }: { alerta: Alerta }) {
    const severidad = nivelSeveridad(alerta.horasAutonomia);

    return (
        <div className={`alerta alerta-${severidad}`} role="alert">
            <strong>⚠ {alerta.vehiculoId}</strong>
            <p>{alerta.mensaje}</p>
            <small>
                Autonomía: {alerta.horasAutonomia.toFixed(2)} h — Nivel: {alerta.nivelCombustible.toFixed(1)} L
            </small>
        </div>
    );
}