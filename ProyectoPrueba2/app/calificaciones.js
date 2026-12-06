import Protegida from '../components/Protegida';
import CalificacionesScreen from '../screens/ParticipanteScreens/CalificacionesScreen';

export default function RutaCalificacionesScreen() {
  return (
    <Protegida roles={['Participante']}>
      <CalificacionesScreen />
    </Protegida>
  );
}
