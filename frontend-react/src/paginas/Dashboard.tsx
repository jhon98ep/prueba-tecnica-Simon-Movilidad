import { useAutenticacion } from '../hooks/useAutenticacion';
import { useSensores } from '../hooks/useSensores';
import { TarjetaLectura } from '../componentes/TarjetaLectura';
import { TarjetaAlerta } from '../componentes/AlertaCombustible';
import { MapaVehiculos } from '../componentes/MapaVehiculos';
import { GraficoHistorico } from '../componentes/GraficoHistorico';

export function Dashboard() {
    const { token, rol, cerrarSesion } = useAutenticacion();
    const esAdmin = rol === 'admin';
    const { lecturas, alertas, cargando, error, recargar, enLinea, usandoCache } = useSensores(token, esAdmin);

    return (
        <main className="dashboard">
            <header>
                <h1>Panel de Monitoreo</h1>
                <div>
                    <span className={enLinea ? 'estado-online' : 'estado-offline'}>
                        {enLinea ? '● En línea' : '● Sin conexión'}
                    </span>
                    <span className="rol">Rol: {rol}</span>
                    <button onClick={recargar}>Recargar</button>
                    <button onClick={cerrarSesion}>Salir</button>
                </div>
            </header>

            {usandoCache && <div className="aviso-cache">Mostrando datos en caché local</div>}

            {esAdmin && alertas.length > 0 && (
                <section className="alertas">
                    <h2>Alertas críticas</h2>
                    {alertas.map((a, i) => <TarjetaAlerta key={i} alerta={a} />)}
                </section>
            )}

            <section className="mapa-seccion">
                <h2>Ubicaciones en vivo</h2>
                <MapaVehiculos lecturas={lecturas} />
            </section>

            <section className="grafico-seccion">
                <h2>Histórico</h2>
                <GraficoHistorico lecturas={lecturas} />
            </section>

            <section>
                <h2>Lecturas recientes</h2>
                {cargando && <p>Cargando…</p>}
                {error && <p className="error">{error}</p>}
                <div className="grid">
                    {lecturas.map((l) => <TarjetaLectura key={l.id} lectura={l} />)}
                </div>
            </section>
        </main>
    );
}