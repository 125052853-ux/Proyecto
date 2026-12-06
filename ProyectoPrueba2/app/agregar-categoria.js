import Protegida from '../components/Protegida';
import AgregarCategoriaScreen from '../screens/AdminScreens/AgregarCategoriaScreen';

export default function RutaAgregarCategoriaScreen() {
  return (
    <Protegida permiso="categorias">
      <AgregarCategoriaScreen />
    </Protegida>
  );
}
