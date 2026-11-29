import { openDB, type IDBPDatabase } from 'idb';
import type { LecturaSensor } from '../types';

const NOMBRE_BD = 'monitoreo-offline';
const VERSION_BD = 1;
const ALMACEN_LECTURAS = 'lecturas';

let promesaBD: Promise<IDBPDatabase> | null = null;

function obtenerBD() {
    if (!promesaBD) {
        promesaBD = openDB(NOMBRE_BD, VERSION_BD, {
            upgrade(bd) {
                if (!bd.objectStoreNames.contains(ALMACEN_LECTURAS)) {
                    const almacen = bd.createObjectStore(ALMACEN_LECTURAS, { keyPath: 'id' });
                    almacen.createIndex('porVehiculo', 'vehiculoId');
                    almacen.createIndex('porFecha', 'creadoEn');
                }
            },
        });
    }
    return promesaBD;
}

export async function guardarLecturas(lecturas: LecturaSensor[]) {
    const bd = await obtenerBD();
    const tx = bd.transaction(ALMACEN_LECTURAS, 'readwrite');
    await Promise.all([...lecturas.map((l) => tx.store.put(l)), tx.done]);
}

export async function leerLecturas(): Promise<LecturaSensor[]> {
    const bd = await obtenerBD();
    const todas = await bd.getAll(ALMACEN_LECTURAS);
    return todas.sort((a, b) => (a.creadoEn < b.creadoEn ? 1 : -1)).slice(0, 100);
}