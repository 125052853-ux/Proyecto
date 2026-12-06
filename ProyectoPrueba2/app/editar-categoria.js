import Protegida from '../components/Protegida';
import EditarCategoriaScreen from '../screens/AdminScreens/EditarCategoriaScreen';

export default function RutaEditarCategoriaScreen() {
  return (
    <Protegida permiso="categorias">
      <EditarCategoriaScreen />
    </Protegida>
  );
}
