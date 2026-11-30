import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProveedorAuth, useAutenticacion } from './hooks/useAutenticacion';
import { Login } from './paginas/Login';
import { Dashboard } from './paginas/Dashboard';
import type { JSX } from 'react/jsx-runtime';

function RutaProtegida({ children }: { children: JSX.Element }) {
  const { autenticado, cargandoInicial } = useAutenticacion();

  if (cargandoInicial) {
    return <div style={{ color: 'white', textAlign: 'center', marginTop: '20vh' }}>Cargando sesion...</div>;
  }
  
  return autenticado ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <ProveedorAuth>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<RutaProtegida><Dashboard /></RutaProtegida>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ProveedorAuth>
  );
}