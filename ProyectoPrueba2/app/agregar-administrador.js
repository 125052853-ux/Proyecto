import Protegida from '../components/Protegida';
import AgregarAdministradorScreen from '../screens/RootScreens/AgregarAdministradorScreen';

export default function RutaAgregarAdministradorScreen() {
  return (
    <Protegida permiso="administradores">
      <AgregarAdministradorScreen />
    </Protegida>
  );
}
