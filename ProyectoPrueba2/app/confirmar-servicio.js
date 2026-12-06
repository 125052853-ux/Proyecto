import Protegida from '../components/Protegida';
import ConfirmarServicioScreen from '../screens/ParticipanteScreens/ConfirmarServicioScreen';

export default function RutaConfirmarServicioScreen() {
  return (
    <Protegida roles={['Participante']}>
      <ConfirmarServicioScreen />
    </Protegida>
  );
}
