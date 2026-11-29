export interface LecturaSensor {
    id: number;
    vehiculoId: string;
    latitud: number;
    longitud: number;
    velocidad: number;
    combustible: number;
    temperatura: number;
    consumoPromedio: number;
    creadoEn: string;
}

export interface AlertaCombustible {
    vehiculoId: string;
    nivelCombustible: number;
    horasAutonomia: number;
    mensaje: string;
}

export type Rol = 'admin' | 'operador';

export interface RespuestaAuth {
    token: string;
    rol: Rol;
}

export interface EventoWebSocket {
    tipo: string;
    payload: unknown;
}