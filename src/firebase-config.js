// Configuración de Firebase de la app.
//
// Pega aquí los datos de tu proyecto de Firebase:
// Consola de Firebase → Configuración del proyecto → Tus apps → App web → "Configuración del SDK".
// Estos valores no son secretos (identifican el proyecto); la protección de los
// datos la dan las reglas de Firestore (archivo firestore.rules).
export const firebaseConfig = {
  apiKey: 'AIzaSyA9aYcgCz71UBf57Oj6K6Bw0ggiF4yOwQ4',
  authDomain: 'genograma-clinico-upn.firebaseapp.com',
  projectId: 'genograma-clinico-upn',
  storageBucket: 'genograma-clinico-upn.firebasestorage.app',
  messagingSenderId: '392564813112',
  appId: '1:392564813112:web:8545d5a01772cacaca25cd',
};

// Dirección del servicio del asistente de IA (opcional). Déjala vacía para que
// el asistente no aparezca. Ver README, sección "Asistente de IA".
export const IA_URL = '';
