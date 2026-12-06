import Protegida from '../components/Protegida';
import CursosScreen from '../screens/ParticipanteScreens/CursosScreen';

export default function RutaCursosScreen() {
  return (
    <Protegida roles={['Participante', 'Invitado']}>
      <CursosScreen />
    </Protegida>
  );
}
