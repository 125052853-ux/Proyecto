import Protegida from '../components/Protegida';
import PedirServicioScreen from '../screens/ParticipanteScreens/PedirServicioScreen';

export default function RutaPedirServicioScreen() {
  return (
    <Protegida roles={['Participante', 'Invitado']}>
      <PedirServicioScreen />
    </Protegida>
  );
}
