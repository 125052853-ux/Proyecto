import Protegida from '../components/Protegida';
import HistorialScreen from '../screens/ParticipanteScreens/HistorialScreen';

export default function RutaHistorialScreen() {
  return (
    <Protegida roles={['Participante']}>
      <HistorialScreen />
    </Protegida>
  );
}
