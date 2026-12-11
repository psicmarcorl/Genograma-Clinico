# Genograma Clínico

Herramienta clínica privada para construir genogramas familiares, en el celular o en la computadora.
Cada cuenta tiene su propio espacio: los genogramas solo los ve quien los creó.

Esta versión es la app que estaba en Base44, rehecha como sitio estático para **GitHub Pages**,
con el inicio de sesión y los datos en **Firebase** (Authentication + Firestore).

## Qué cambió respecto a Base44

- **Inicio de sesión:** correo y contraseña con Firebase. Ya no pide código de 6 dígitos al
  crear la cuenta. «¿Olvidaste tu contraseña?» manda el correo de Firebase para cambiarla.
- **Datos:** genogramas, personas, vínculos y ajustes se guardan en Firestore. Las reglas
  (`firestore.rules`) solo dejan a cada cuenta leer y cambiar lo suyo.
- **Eliminar cuenta:** borra los genogramas, personas, vínculos, ajustes y la cuenta de acceso.
- **Asistente de IA:** queda apagado. Necesita un servicio de servidor que GitHub Pages no tiene
  (ver `referencia-base44/LEEME.md`). El resto de la app funciona igual.
- **Direcciones:** la app usa rutas con `#` (por ejemplo `.../#/login`) para funcionar en GitHub Pages.

## Paso 1. Crear el proyecto de Firebase

1. Entra a <https://console.firebase.google.com> con tu cuenta de Google y elige **Agregar proyecto**
   (por ejemplo, `genograma-clinico`). Google Analytics no hace falta.
2. **Authentication** → **Comenzar** → pestaña **Método de acceso** → activa **Correo electrónico/contraseña**.
3. **Firestore Database** → **Crear base de datos** → elige una ubicación (por ejemplo `us-central1`
   o `northamerica-south1`) → **Iniciar en modo de producción**.
4. En Firestore, pestaña **Reglas**: borra lo que haya, pega todo el contenido del archivo
   `firestore.rules` de este repositorio y pulsa **Publicar**.
5. **Configuración del proyecto** (engrane) → **Tus apps** → icono **Web** (`</>`) → registra la app
   (sin Firebase Hosting). Copia los valores de `firebaseConfig` que te muestra.

El plan gratuito de Firebase (Spark) alcanza para este uso.

## Paso 2. Pegar la configuración

Abre `src/firebase-config.js` (en GitHub: abre el archivo → lápiz ✏️) y reemplaza los valores
de ejemplo (`PEGA_AQUI_TU_API_KEY`, `TU-PROYECTO`, etc.) por los de tu proyecto. Guarda con
**Commit changes**.

Estos valores no son secretos: identifican el proyecto. Lo que protege los datos son las reglas del paso 1.

## Paso 3. Publicar en GitHub Pages

En el plan gratuito de GitHub, Pages solo funciona con repositorios **públicos**. Al hacerlo
público, cualquiera puede ver el **código** (no los datos de tus pacientes, que están en Firebase
protegidos por las reglas).

1. **Settings** → **General** → al final, **Change repository visibility** → **Public**.
2. **Settings** → **Pages** → en **Source** elige **GitHub Actions**.
3. Pestaña **Actions** → **Publicar en GitHub Pages** → **Run workflow**. Desde entonces se publica
   sola cada vez que cambies algo en `main`.
4. La dirección queda como `https://TU-USUARIO.github.io/genograma-clinico/`.
5. De vuelta en Firebase: **Authentication** → **Configuración** → **Dominios autorizados** →
   **Agregar dominio** → `TU-USUARIO.github.io`.

## Probarla en tu computadora (opcional)

Necesitas Node.js 20 o más reciente.

```bash
npm install
npm run dev
```

Para probar sin tocar tu proyecto real, con los emuladores de Firebase
(`npm install -g firebase-tools`):

```bash
firebase emulators:start --only auth,firestore --project demo-genograma
npm run emulador
```

## Estructura

- `src/api/client.js`: capa de datos sobre Firebase (sustituye al SDK de Base44).
- `src/firebase-config.js`: datos de tu proyecto de Firebase.
- `firestore.rules`: reglas de seguridad (cada cuenta ve solo lo suyo).
- `src/pages/Workspace.jsx`, `src/components/genogram/`, `src/lib/genogram/`: la app del genograma.
- `.github/workflows/pages.yml`: publicación automática en GitHub Pages.
