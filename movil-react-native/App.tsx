import { StatusBar } from 'expo-status-bar';
import { ProveedorAuth } from './src/context/AutenticacionContexto';
import { Navegacion } from './src/navegacion';

export default function App() {
  return (
    <ProveedorAuth>
      <StatusBar style="light" />
      <Navegacion />
    </ProveedorAuth>
  );
}