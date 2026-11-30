import { useCallback, useEffect, useState } from 'react';
import { obtenerLecturas } from '../api/sensores';
import { guardarLecturas, leerLecturas } from '../offline/almacen';
import { mostrarAlertaLocal } from '../notificaciones/configurar';
import type { AlertaCombustible, LecturaSensor } from '../types';
import { useWebSocket } from './useWebSocket';

export function useSensores(token: string | null, esAdmin: boolean) {
    const [lecturas, setLecturas] = useState<LecturaSensor[]>([]);
    const [alertas, setAlertas] = useState<AlertaCombustible[]>([]);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [usandoCache, setUsandoCache] = useState(false);

    const cargar = useCallback(async () => {
        if (!token) return;
        setCargando(true);
        setError(null);
        try {
            const datos = await obtenerLecturas(token);
            setLecturas(datos);
            setUsandoCache(false);
            await guardarLecturas(datos);
        } catch (e) {
            const enCache = await leerLecturas();
            setLecturas(enCache);
            setUsandoCache(true);
            if (enCache.length === 0) {
                setError(e instanceof Error ? e.message : 'Error sin cache disponible');
            }
        } finally {
            setCargando(false);
        }
    }, [token]);

    useEffect(() => {
        cargar();
    }, [cargar]);

    useWebSocket((evento) => {
        if (evento.tipo === 'nueva_lectura') {
            const lectura = evento.payload as LecturaSensor;
            setLecturas((previas) => [lectura, ...previas].slice(0, 100));
            guardarLecturas([lectura]);
        }
        if (evento.tipo === 'alerta_combustible') {
            const alerta = evento.payload as AlertaCombustible;
            if (esAdmin) {
                setAlertas((previas) => [alerta, ...previas].slice(0, 10));
                mostrarAlertaLocal(
                    `Combustible critico: ${alerta.vehiculoId}`,
                    alerta.mensaje
                );
            }
        }
    });

    return { lecturas, alertas, cargando, error, recargar: cargar, usandoCache };
}