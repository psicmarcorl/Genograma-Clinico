// Configuración de Firebase de la app.
//
// Pega aquí los datos de tu proyecto de Firebase:
// Consola de Firebase → Configuración del proyecto → Tus apps → App web → "Configuración del SDK".
// Estos valores no son secretos (identifican el proyecto); la protección de los
// datos la dan las reglas de Firestore (archivo firestore.rules).
export const firebaseConfig = {
  apiKey: 'PEGA_AQUI_TU_API_KEY',
  authDomain: 'TU-PROYECTO.firebaseapp.com',
  projectId: 'TU-PROYECTO',
  storageBucket: 'TU-PROYECTO.appspot.com',
  messagingSenderId: '000000000000',
  appId: 'PEGA_AQUI_TU_APP_ID',
};

// Dirección del servicio del asistente de IA (opcional). Déjala vacía para que
// el asistente no aparezca. Ver README, sección "Asistente de IA".
export const IA_URL = '';
