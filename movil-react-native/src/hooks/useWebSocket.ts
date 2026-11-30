import { useEffect, useRef } from 'react';
import { URL_WS } from '../api/cliente';
import type { EventoWebSocket } from '../types';

export function useWebSocket(alRecibir: (evento: EventoWebSocket) => void) {
    const refCallback = useRef(alRecibir);
    refCallback.current = alRecibir;

    useEffect(() => {
        let reconectar: ReturnType<typeof setTimeout>;
        let socket: WebSocket | null = null;
        let activo = true;

        const conectar = () => {
            socket = new WebSocket(URL_WS);
            socket.onmessage = (evento) => {
                try {
                    refCallback.current(JSON.parse(evento.data as string));
                } catch {
                    return;
                }
            };
            socket.onclose = () => {
                if (activo) reconectar = setTimeout(conectar, 2000);
            };
        };

        conectar();

        return () => {
            activo = false;
            clearTimeout(reconectar);
            socket?.close();
        };
    }, []);
}