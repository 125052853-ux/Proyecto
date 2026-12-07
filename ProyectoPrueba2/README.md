# Banco de Tiempo y Talento — App móvil

React Native + Expo SDK 58 · JavaScript · Expo Router · SQLite (`expo-sqlite`).

## Ejecutar

```bash
npm install
npx expo install --fix      # alinea las versiones de los paquetes con el SDK
npx expo start              # escanea el QR con Expo Go (Android / iOS)
```

La base de datos `banco_tiempo_talento.db` se crea en el dispositivo la primera vez que se abre la app,
con categorías, participantes y servicios de ejemplo.

## Cuentas de prueba

 verificar bien los correos para evitar confusiones
 
| Rol | Correo | Contraseña |
|---|---|---|
| Root | root@banco.com | Root1234 |
| Administrador | admin@banco.com | Admin1234 |
| Participante | jorge@banco.com | Banco1234 |
| Participante | antonio@banco.com | Banco1234 |
| Participante | ana@banco.com | Banco1234 |

Los botones "Entrar como administrador / Root (prueba)" del login inician sesión con estas cuentas.
Para reiniciar los datos, borra la app de Expo Go (o sus datos) y vuelve a abrirla.

## Estructura

```
app/                 Rutas (Expo Router)
  (tabs)/            Participante: inicio, habilidades, publicar, solicitudes, perfil
  (admin)/(tabs)/    Administrador: usuarios, categorías, reportes, perfil
  (root)/            Root: administradores, usuarios, reportes, perfil (+ categorías)
  *.js               Pantallas apiladas (detalle, calificar, créditos, etc.)
screens/             Interfaces del diseño original, conectadas a la base de datos
components/          Componentes del diseño + modales, calendario, control de acceso
database/db.js       Esquema SQLite y datos iniciales
services/            Lógica de negocio (auth, usuarios, catálogo, intercambios, créditos,
                     valoraciones, cursos, reportes, notificaciones/bitácora)
context/             Sesión (AuthContext) y tema
utils/               Validaciones, formato de fechas, SHA-256, diálogos
```
