import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { login as loginApi, registrar as registrarApi } from '../api/sensores';
import type { Rol } from '../types';

interface ContextoAuth {
    token: string | null;
    rol: Rol | null;
    autenticado: boolean;
    cargandoInicial: boolean;
    iniciarSesion: (correo: string, contrasena: string) => Promise<void>;
    registrarse: (correo: string, contrasena: string, rol?: Rol) => Promise<void>;
    cerrarSesion: () => Promise<void>;
}

const CLAVE_TOKEN = 'token_vehiculos';
const CLAVE_ROL = 'rol_vehiculos';
const Contexto = createContext<ContextoAuth | null>(null);

export function ProveedorAuth({ children }: { children: ReactNode }) {
    const [token, setToken] = useState<string | null>(null);
    const [rol, setRol] = useState<Rol | null>(null);
    const [cargandoInicial, setCargandoInicial] = useState(true);

    useEffect(() => {
        Promise.all([AsyncStorage.getItem(CLAVE_TOKEN), AsyncStorage.getItem(CLAVE_ROL)])
            .then(([tokenGuardado, rolGuardado]) => {
                if (tokenGuardado) setToken(tokenGuardado);
                if (rolGuardado) setRol(rolGuardado as Rol);
            })
            .finally(() => setCargandoInicial(false));
    }, []);

    const guardarSesion = async (nuevoToken: string, nuevoRol: Rol) => {
        await AsyncStorage.multiSet([
            [CLAVE_TOKEN, nuevoToken],
            [CLAVE_ROL, nuevoRol],
        ]);
        setToken(nuevoToken);
        setRol(nuevoRol);
    };

    const iniciarSesion = async (correo: string, contrasena: string) => {
        const respuesta = await loginApi(correo, contrasena);
        await guardarSesion(respuesta.token, respuesta.rol);
    };

    const registrarse = async (correo: string, contrasena: string, rolSolicitado: Rol = 'operador') => {
        const respuesta = await registrarApi(correo, contrasena, rolSolicitado);
        await guardarSesion(respuesta.token, respuesta.rol);
    };

    const cerrarSesion = async () => {
        await AsyncStorage.multiRemove([CLAVE_TOKEN, CLAVE_ROL]);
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