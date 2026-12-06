import Protegida from '../components/Protegida';
import AgregarHabilidadScreen from '../screens/ParticipanteScreens/AgregarHabilidadScreen';

export default function RutaAgregarHabilidadScreen() {
  return (
    <Protegida roles={['Participante']}>
      <AgregarHabilidadScreen />
    </Protegida>
  );
}
