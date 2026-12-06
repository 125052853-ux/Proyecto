import Protegida from '../components/Protegida';
import CalificarServicioScreen from '../screens/ParticipanteScreens/CalificarServicioScreen';

export default function RutaCalificarServicioScreen() {
  return (
    <Protegida roles={['Participante']}>
      <CalificarServicioScreen />
    </Protegida>
  );
}
