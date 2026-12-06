import Protegida from '../../../components/Protegida';
import AdminReportesScreen from '../../../screens/AdminScreens/AdminReportesScreen';

export default function RutaAdminReportesScreen() {
  return (
    <Protegida permiso="reportes">
      <AdminReportesScreen />
    </Protegida>
  );
}
