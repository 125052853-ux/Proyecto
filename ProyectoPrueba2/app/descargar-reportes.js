import Protegida from '../components/Protegida';
import DescargarReportesScreen from '../screens/AdminScreens/DescargarReportesScreen';

export default function RutaDescargarReportesScreen() {
  return (
    <Protegida permiso="reportes">
      <DescargarReportesScreen />
    </Protegida>
  );
}
