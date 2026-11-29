const URL_BASE = import.meta.env.VITE_URL_API ?? 'http://localhost:8080';

export class ErrorApi extends Error {
    codigo: number;

    constructor(codigo: number, mensaje: string) {
        super(mensaje);
        this.codigo = codigo;
        this.name = 'ErrorApi';
    }
}

export async function solicitar<T>(
    ruta: string,
    opciones: RequestInit = {},
    token?: string
): Promise<T> {
    const encabezados: Record<string, string> = {
        'Content-Type': 'application/json',
        ...((opciones.headers as Record<string, string>) ?? {}),
    };

    if (token) encabezados.Authorization = `Bearer ${token}`;

    const respuesta = await fetch(`${URL_BASE}${ruta}`, { ...opciones, headers: encabezados });
    const texto = await respuesta.text();

    if (!respuesta.ok) {
        let mensaje = 'Error en la solicitud';
        try {
            mensaje = JSON.parse(texto).error ?? mensaje;
        } catch {
            mensaje = texto || mensaje;
        }
        throw new ErrorApi(respuesta.status, mensaje);
    }

    return texto ? (JSON.parse(texto) as T) : (undefined as T);
}