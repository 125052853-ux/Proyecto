import Protegida from '../components/Protegida';
import DetalleIntercambioScreen from '../screens/ParticipanteScreens/DetalleIntercambioScreen';

export default function RutaDetalleIntercambioScreen() {
  return (
    <Protegida roles={['Participante']}>
      <DetalleIntercambioScreen />
    </Protegida>
  );
}
