import { useCallback, useEffect, useState } from 'react';
import { obtenerLecturas } from '../api/sensores';
import { guardarLecturas, leerLecturas } from '../offline/almacen';
import type { AlertaCombustible, LecturaSensor } from '../types';
import { useWebSocket } from './useWebSocket';

export function useSensores(token: string | null, esAdmin: boolean = false) {
    const [lecturas, setLecturas] = useState<LecturaSensor[]>([]);
    const [alertas, setAlertas] = useState<AlertaCombustible[]>([]);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [enLinea, setEnLinea] = useState(navigator.onLine);
    const [usandoCache, setUsandoCache] = useState(false);

    useEffect(() => {
        const alCambiar = () => setEnLinea(navigator.onLine);
        window.addEventListener('online', alCambiar);
        window.addEventListener('offline', alCambiar);
        return () => {
            window.removeEventListener('online', alCambiar);
            window.removeEventListener('offline', alCambiar);
        };
    }, []);

    const enmascararId = (id: string) => {
        if (id.length <= 8) return "DEV-****";
        return "DEV-" + id.slice(0, 4) + "****" + id.slice(-4);
    };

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
            const datosFiltrados = esAdmin ? enCache : enCache.map(l => ({ ...l, vehiculoId: enmascararId(l.vehiculoId) }));
            setLecturas(datosFiltrados);
            setUsandoCache(true);
            if (enCache.length === 0) {
                setError(e instanceof Error ? e.message : 'Error sin cache disponible');
            }
        } finally {
            setCargando(false);
        }
    }, [token, esAdmin]);

    useEffect(() => { cargar(); }, [cargar]);

    useWebSocket((evento) => {
        if (evento.tipo === 'nueva_lectura') {
            const lecturaOriginal = evento.payload as LecturaSensor;

            const lecturaFinal = esAdmin
                ? lecturaOriginal
                : { ...lecturaOriginal, vehiculoId: enmascararId(lecturaOriginal.vehiculoId) };

            setLecturas((previas) => [lecturaFinal, ...previas].slice(0, 100));
            guardarLecturas([lecturaFinal]);
        }
        if (evento.tipo === 'alerta_combustible') {
            setAlertas((previas) => [evento.payload as AlertaCombustible, ...previas].slice(0, 10));
        }
    });

    return { lecturas, alertas, cargando, error, recargar: cargar, enLinea, usandoCache };
}