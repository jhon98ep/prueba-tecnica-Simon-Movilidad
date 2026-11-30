import AsyncStorage from '@react-native-async-storage/async-storage';
import type { LecturaSensor } from '../types';

const CLAVE = 'lecturas_cache';
const MAXIMO = 100;

export async function guardarLecturas(lecturas: LecturaSensor[]) {
    try {
        const previas = await leerLecturas();
        const mapa = new Map<number, LecturaSensor>();
        for (const l of [...lecturas, ...previas]) mapa.set(l.id, l);
        const ordenadas = Array.from(mapa.values())
            .sort((a, b) => (a.creadoEn < b.creadoEn ? 1 : -1))
            .slice(0, MAXIMO);
        await AsyncStorage.setItem(CLAVE, JSON.stringify(ordenadas));
    } catch {
        return;
    }
}

export async function leerLecturas(): Promise<LecturaSensor[]> {
    try {
        const crudo = await AsyncStorage.getItem(CLAVE);
        return crudo ? (JSON.parse(crudo) as LecturaSensor[]) : [];
    } catch {
        return [];
    }
}