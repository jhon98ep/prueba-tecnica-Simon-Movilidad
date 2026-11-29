import { useEffect, useRef } from 'react';
import type { EventoWebSocket } from '../types';

const URL_WS = import.meta.env.VITE_URL_WS ?? 'ws://localhost:8080/ws';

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
                    refCallback.current(JSON.parse(evento.data));
                } catch {
                    // ignorar mensajes invalidos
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