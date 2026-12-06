import Protegida from '../../components/Protegida';
import AgregarUsuarioScreen from '../../screens/AdminScreens/AgregarUsuarioScreen';

export default function RutaAgregarUsuarioScreen() {
  return (
    <Protegida permiso="usuarios">
      <AgregarUsuarioScreen />
    </Protegida>
  );
}
