import { solicitar } from './cliente';
import type { LecturaSensor, RespuestaAuth } from '../types';

export function login(correo: string, contrasena: string) {
    return solicitar<RespuestaAuth>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ correo, contrasena }),
    });
}

export function registrar(correo: string, contrasena: string, rol: 'admin' | 'operador' = 'operador') {
    return solicitar<RespuestaAuth>('/auth/registro', {
        method: 'POST',
        body: JSON.stringify({ correo, contrasena, rol }),
    });
}

export function obtenerLecturas(token: string, vehiculoId?: string) {
    const consulta = vehiculoId ? `?vehiculoId=${encodeURIComponent(vehiculoId)}` : '';
    return solicitar<LecturaSensor[]>(`/sensores${consulta}`, {}, token);
}