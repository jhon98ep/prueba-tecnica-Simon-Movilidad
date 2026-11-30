import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { login as loginApi, registrar as registrarApi } from '../api/sensores';
import type { Rol } from '../types';

interface ContextoAuth {
    token: string | null;
    rol: Rol | null;
    autenticado: boolean;
    cargandoInicial: boolean;
    iniciarSesion: (correo: string, contrasena: string) => Promise<void>;
    registrarse: (correo: string, contrasena: string, rol?: Rol) => Promise<void>;
    cerrarSesion: () => void;
}

const CLAVE_TOKEN = 'token_vehiculos';
const CLAVE_ROL = 'rol_vehiculos';
const Contexto = createContext<ContextoAuth | null>(null);

export function ProveedorAuth({ children }: { children: ReactNode }) {
    const [token, setToken] = useState<string | null>(null);
    const [rol, setRol] = useState<Rol | null>(null);
    const [cargandoInicial, setCargandoInicial] = useState(true);

    useEffect(() => {
        const tokenGuardado = localStorage.getItem(CLAVE_TOKEN);
        const rolGuardado = localStorage.getItem(CLAVE_ROL) as Rol | null;
        if (tokenGuardado) setToken(tokenGuardado);
        if (rolGuardado) setRol(rolGuardado);
        setCargandoInicial(false);
    }, []);

    const guardarSesion = (nuevoToken: string, nuevoRol: Rol) => {
        localStorage.setItem(CLAVE_TOKEN, nuevoToken);
        localStorage.setItem(CLAVE_ROL, nuevoRol);
        setToken(nuevoToken);
        setRol(nuevoRol);
    };

    const iniciarSesion = async (correo: string, contrasena: string) => {
        const respuesta = await loginApi(correo, contrasena);
        guardarSesion(respuesta.token, respuesta.rol);
    };

    const registrarse = async (correo: string, contrasena: string, rolSolicitado: Rol = 'operador') => {
        const respuesta = await registrarApi(correo, contrasena, rolSolicitado);
        guardarSesion(respuesta.token, respuesta.rol);
    };

    const cerrarSesion = () => {
        localStorage.removeItem(CLAVE_TOKEN);
        localStorage.removeItem(CLAVE_ROL);
        setToken(null);
        setRol(null);
    };

    return (
        <Contexto.Provider
            value={{ token, rol, autenticado: Boolean(token), cargandoInicial, iniciarSesion, registrarse, cerrarSesion }}
        >
            {children}
        </Contexto.Provider>
    );
}

export function useAutenticacion() {
    const contexto = useContext(Contexto);
    if (!contexto) throw new Error('useAutenticacion debe usarse dentro de ProveedorAuth');
    return contexto;
}