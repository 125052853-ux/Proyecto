import Protegida from '../components/Protegida';
import IntercambiosScreen from '../screens/ParticipanteScreens/IntercambiosScreen';

export default function RutaIntercambiosScreen() {
  return (
    <Protegida roles={['Participante']}>
      <IntercambiosScreen />
    </Protegida>
  );
}
