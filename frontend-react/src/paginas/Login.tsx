import { useState, type FormEvent } from 'react';
import { useAutenticacion } from '../hooks/useAutenticacion';
import { useNavigate } from 'react-router-dom';
import type { Rol } from '../types';

export function Login() {
    const { iniciarSesion, registrarse } = useAutenticacion();
    const [correo, setCorreo] = useState('');
    const [contrasena, setContrasena] = useState('');
    const [rol, setRol] = useState<Rol>('operador');
    const [modoRegistro, setModoRegistro] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [cargando, setCargando] = useState(false);
    const navegar = useNavigate();

    const enviar = async (e: FormEvent) => {
        e.preventDefault();
        setCargando(true);
        setError(null);
        try {
            if (modoRegistro) await registrarse(correo, contrasena, rol);
            else await iniciarSesion(correo, contrasena);
            navegar('/');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error');
        } finally {
            setCargando(false);
        }
    };

    return (
        <main className="login">
            <h1>{modoRegistro ? 'Crear cuenta' : 'Iniciar sesión'}</h1>
            <form onSubmit={enviar}>
                <label>
                    Correo
                    <input type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} required />
                </label>
                <label>
                    Contraseña
                    <input type="password" value={contrasena} onChange={(e) => setContrasena(e.target.value)} required minLength={6} />
                </label>
                {modoRegistro && (
                    <label>
                        Rol
                        <select value={rol} onChange={(e) => setRol(e.target.value as Rol)}>
                            <option value="operador">Operador</option>
                            <option value="admin">Administrador</option>
                        </select>
                    </label>
                )}
                {error && <p className="error">{error}</p>}
                <button type="submit" disabled={cargando}>
                    {cargando ? 'Procesando…' : modoRegistro ? 'Registrarse' : 'Entrar'}
                </button>
            </form>
            <button className="enlace" onClick={() => setModoRegistro(!modoRegistro)}>
                {modoRegistro ? 'Ya tengo cuenta' : 'Crear cuenta nueva'}
            </button>
        </main>
    );
}