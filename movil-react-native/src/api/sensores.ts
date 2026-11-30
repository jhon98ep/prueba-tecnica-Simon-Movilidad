import { solicitar } from './cliente';
import type { LecturaSensor, RespuestaAuth, Rol } from '../types';

export function login(correo: string, contrasena: string) {
    return solicitar<RespuestaAuth>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ correo, contrasena }),
    });
}

export function registrar(correo: string, contrasena: string, rol: Rol = 'operador') {
    return solicitar<RespuestaAuth>('/auth/registro', {
        method: 'POST',
        body: JSON.stringify({ correo, contrasena, rol }),
    });
}

export function obtenerLecturas(token: string) {
    return solicitar<LecturaSensor[]>('/sensores', {}, token);
}