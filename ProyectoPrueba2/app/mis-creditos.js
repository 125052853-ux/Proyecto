import Protegida from '../components/Protegida';
import MisCreditosScreen from '../screens/ParticipanteScreens/MisCreditosScreen';

export default function RutaMisCreditosScreen() {
  return (
    <Protegida roles={['Participante']}>
      <MisCreditosScreen />
    </Protegida>
  );
}
