import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, Legend } from 'recharts';
import type { LecturaSensor } from '../types';

export function GraficoHistorico({ lecturas }: { lecturas: LecturaSensor[] }) {
    const datos = [...lecturas]
        .reverse()
        .map((l) => ({
            hora: new Date(l.creadoEn).toLocaleTimeString(),
            velocidad: l.velocidad,
            combustible: l.combustible,
            temperatura: l.temperatura,
        }));

    return (
        <ResponsiveContainer width="100%" height={300}>
            <LineChart data={datos}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="hora" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155' }} />
                <Legend />
                <Line type="monotone" dataKey="velocidad" stroke="#3b82f6" name="Velocidad (km/h)" />
                <Line type="monotone" dataKey="combustible" stroke="#22c55e" name="Combustible (L)" />
                <Line type="monotone" dataKey="temperatura" stroke="#f97316" name="Temperatura (°C)" />
            </LineChart>
        </ResponsiveContainer>
    );
}