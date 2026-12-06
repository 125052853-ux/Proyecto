import Protegida from '../components/Protegida';
import MisFavoritosScreen from '../screens/ParticipanteScreens/MisFavoritosScreen';

export default function RutaMisFavoritosScreen() {
  return (
    <Protegida roles={['Participante']}>
      <MisFavoritosScreen />
    </Protegida>
  );
}
