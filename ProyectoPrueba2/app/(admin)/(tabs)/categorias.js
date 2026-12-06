import Protegida from '../../../components/Protegida';
import AdminCategoriasScreen from '../../../screens/AdminScreens/AdminCategoriasScreen';

export default function RutaAdminCategoriasScreen() {
  return (
    <Protegida permiso="categorias">
      <AdminCategoriasScreen />
    </Protegida>
  );
}
