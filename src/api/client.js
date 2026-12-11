// Capa de datos de Genograma Clínico sobre Firebase (Auth + Firestore).
//
// Reemplaza al SDK de Base44 con la misma forma de uso:
//   api.entities.<entidad>.list / filter / create / update / delete /
//   bulkCreate / bulkUpdate / deleteMany / aggregate
//   api.auth.me / updateMe / logout
//
// Cada documento guarda created_by_id con el uid de quien lo creó. Las reglas de
// Firestore (firestore.rules) solo dejan leer y escribir los documentos propios,
// así que cada cuenta ve únicamente sus genogramas.

import { initializeApp } from 'firebase/app';
import {
  connectAuthEmulator,
  deleteUser,
  getAuth,
  onAuthStateChanged,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  connectFirestoreEmulator,
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  writeBatch,
} from 'firebase/firestore';
import { firebaseConfig, IA_URL } from '@/firebase-config';

export const firebaseApp = initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);

// Pruebas locales con los emuladores de Firebase: npm run dev -- --mode emulador
if (import.meta.env?.MODE === 'emulador') {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
}

/** Nombre de cada entidad de Base44 → colección de Firestore. */
const COLECCIONES = {
  genogram: 'genogramas',
  person: 'personas',
  relationship: 'vinculos',
  AjustesIA: 'ajustes_ia',
};

const ahora = () => new Date().toISOString();

/** Espera a que Firebase diga si hay sesión (solo la primera vez tarda). */
let usuarioListo;
export const esperarSesion = () => {
  if (!usuarioListo) {
    usuarioListo = new Promise((resolve) => {
      const quitar = onAuthStateChanged(auth, (u) => {
        quitar();
        resolve(u);
      });
    });
  }
  return usuarioListo;
};

const uidActual = () => {
  const u = auth.currentUser;
  if (!u) {
    const error = new Error('Vuelve a iniciar sesión.');
    error.status = 401;
    throw error;
  }
  return u.uid;
};

const aRegistro = (snap) => ({ id: snap.id, ...snap.data() });

/** Firestore no acepta undefined: se guarda como null. */
const limpiar = (obj) => {
  const salida = {};
  Object.entries(obj || {}).forEach(([k, v]) => {
    if (k === 'id') return;
    salida[k] = v === undefined ? null : v;
  });
  return salida;
};

const ordenar = (lista, sort) => {
  if (!sort) return lista;
  const desc = sort.startsWith('-');
  const campo = desc ? sort.slice(1) : sort;
  return [...lista].sort((a, b) => {
    const va = a[campo] ?? '';
    const vb = b[campo] ?? '';
    if (va < vb) return desc ? 1 : -1;
    if (va > vb) return desc ? -1 : 1;
    return 0;
  });
};

/** Lotes de escritura de 400 operaciones (Firestore permite 500). */
const enLotes = async (items, aplicar) => {
  for (let i = 0; i < items.length; i += 400) {
    const lote = writeBatch(db);
    items.slice(i, i + 400).forEach((item) => aplicar(lote, item));
    await lote.commit();
  }
};

function crearEntidad(nombre) {
  const col = () => collection(db, COLECCIONES[nombre]);

  const buscar = async (filtros = {}, { sort, limit } = {}) => {
    const uid = uidActual();
    const condiciones = [where('created_by_id', '==', uid)];
    Object.entries(filtros || {}).forEach(([campo, valor]) => {
      if (campo === 'created_by_id' || valor === undefined) return;
      condiciones.push(where(campo, '==', valor));
    });
    const snap = await getDocs(query(col(), ...condiciones));
    let lista = ordenar(snap.docs.map(aRegistro), sort);
    if (limit) lista = lista.slice(0, limit);
    return lista;
  };

  const nuevoRegistro = (datos) => {
    const marca = ahora();
    return {
      ...limpiar(datos),
      created_by_id: uidActual(),
      created_date: marca,
      updated_date: marca,
    };
  };

  return {
    list: (opciones = {}) => buscar({}, opciones),
    filter: (filtros, opciones = {}) => buscar(filtros, opciones),

    async create(datos) {
      const ref = doc(col());
      const registro = nuevoRegistro(datos);
      await setDoc(ref, registro);
      return { id: ref.id, ...registro };
    },

    async update(id, cambios) {
      const datos = { ...limpiar(cambios), updated_date: ahora() };
      delete datos.created_by_id;
      await updateDoc(doc(db, COLECCIONES[nombre], id), datos);
      return { id, ...datos };
    },

    async delete(id) {
      await deleteDoc(doc(db, COLECCIONES[nombre], id));
    },

    async bulkCreate(lista) {
      const creados = lista.map((datos) => ({ ref: doc(col()), registro: nuevoRegistro(datos) }));
      await enLotes(creados, (lote, { ref, registro }) => lote.set(ref, registro));
      return creados.map(({ ref, registro }) => ({ id: ref.id, ...registro }));
    },

    async bulkUpdate(lista) {
      const marca = ahora();
      await enLotes(lista, (lote, { id, ...cambios }) => {
        const datos = { ...limpiar(cambios), updated_date: marca };
        delete datos.created_by_id;
        lote.update(doc(db, COLECCIONES[nombre], id), datos);
      });
      return lista;
    },

    async deleteMany(filtros = {}) {
      const lista = await buscar(filtros);
      await enLotes(lista, (lote, { id }) => lote.delete(doc(db, COLECCIONES[nombre], id)));
      return { deleted: lista.length };
    },

    /** Solo se usa para contar personas por genograma. */
    async aggregate({ groupBy } = {}) {
      const lista = await buscar({});
      const conteos = {};
      lista.forEach((r) => {
        const clave = r[groupBy];
        conteos[clave] = (conteos[clave] || 0) + 1;
      });
      return { rows: Object.entries(conteos).map(([valor, count]) => ({ [groupBy]: valor, count })) };
    },
  };
}

const entities = Object.fromEntries(Object.keys(COLECCIONES).map((n) => [n, crearEntidad(n)]));

/** Perfil del usuario: datos de Firebase Auth + documento usuarios/{uid}. */
const authApi = {
  async me() {
    const u = (await esperarSesion(), auth.currentUser);
    if (!u) {
      const error = new Error('Sin sesión');
      error.status = 401;
      throw error;
    }
    const snap = await getDoc(doc(db, 'usuarios', u.uid));
    const extra = snap.exists() ? snap.data() : {};
    return {
      id: u.uid,
      email: u.email,
      full_name: u.displayName || extra.full_name || '',
      ...extra,
    };
  },

  async updateMe(cambios) {
    const u = auth.currentUser;
    if (!u) return;
    if (cambios.full_name) await updateProfile(u, { displayName: cambios.full_name });
    await setDoc(
      doc(db, 'usuarios', u.uid),
      { ...limpiar(cambios), created_by_id: u.uid, updated_date: ahora() },
      { merge: true },
    );
  },

  /** Borra el perfil y la cuenta de acceso. Si Firebase pide volver a entrar, solo cierra sesión. */
  async deleteMe() {
    const u = auth.currentUser;
    if (!u) return;
    await deleteDoc(doc(db, 'usuarios', u.uid)).catch(() => {});
    await deleteUser(u).catch(() => {});
  },

  async logout() {
    await signOut(auth);
  },
};

/**
 * Funciones de servidor. GitHub Pages solo sirve archivos estáticos, así que el
 * asistente de IA necesita un servicio aparte (ver README). Si no hay uno
 * configurado en firebase-config.js, responde que no está disponible.
 */
const functions = {
  async invoke(nombre, cuerpo) {
    if (!IA_URL) {
      return {
        data: {
          ok: false,
          mensaje: 'El asistente de IA no está configurado en esta versión de la app.',
        },
      };
    }
    const token = await auth.currentUser?.getIdToken();
    const respuesta = await fetch(`${IA_URL.replace(/\/$/, '')}/${nombre}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: JSON.stringify(cuerpo),
    });
    return { data: await respuesta.json() };
  },
};

export const iaDisponible = Boolean(IA_URL);

export const api = { entities, auth: authApi, functions };
