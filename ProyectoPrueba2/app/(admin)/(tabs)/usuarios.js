import Protegida from '../../../components/Protegida';
import AdminUsuariosScreen from '../../../screens/AdminScreens/AdminUsuariosScreen';

export default function RutaAdminUsuariosScreen() {
  return (
    <Protegida permiso="usuarios">
      <AdminUsuariosScreen />
    </Protegida>
  );
}
