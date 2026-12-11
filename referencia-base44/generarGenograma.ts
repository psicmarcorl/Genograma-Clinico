import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const LIMITE_DIARIO = 20;

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const usuario = await base44.auth
      .me()
      .catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!usuario) {
      return Response.json({ ok: false, motivo: 'sesion', mensaje: 'Vuelve a iniciar sesión.' }, { status: 401 });
    }

    const cuerpo = await req.json().catch(() => ({}));
    const descripcion =
      typeof cuerpo?.descripcion === 'string' ? cuerpo.descripcion.trim().slice(0, 4000) : '';
    if (descripcion.length < 10) {
      return Response.json(
        {
          ok: false,
          motivo: 'texto',
          mensaje: 'Describe a la familia con un poco más de detalle para poder proponer el genograma.',
        },
        { status: 200 },
      );
    }

    const hoy = new Date().toISOString().slice(0, 10);
    const bruto = await base44.entities.AjustesIA.filter({ created_by_id: usuario.id }, { limit: 5 });
    const lista = Array.isArray(bruto) ? bruto : (bruto?.items || []);
    const ajustes = lista[0] || null;

    if (!ajustes || !ajustes.asistente_ia || !ajustes.consentimiento_ia) {
      return Response.json({
        ok: false,
        motivo: 'apagado',
        mensaje: 'El asistente de IA está apagado. Actívalo en Ajustes › Asistente de IA.',
      });
    }

    const usadas = ajustes.solicitudes_fecha === hoy ? Number(ajustes.solicitudes_hoy) || 0 : 0;
    if (usadas >= LIMITE_DIARIO) {
      return Response.json({
        ok: false,
        motivo: 'limite',
        mensaje: `Llegaste al límite de ${LIMITE_DIARIO} solicitudes de IA por hoy. Tus datos y tu texto siguen aquí; puedes continuar mañana.`,
        usadas,
        limite: LIMITE_DIARIO,
      });
    }

    const IDENTIDADES = [
      'hombre', 'mujer', 'hombre_trans', 'mujer_trans',
      'no_binario', 'intersex', 'no_especificado', 'personalizada',
    ];
    const SUBTIPOS_PAREJA = ['matrimonio', 'union_libre', 'separacion', 'divorcio'];
    const SUBTIPOS_EMOCIONAL = ['cercana', 'fusionada', 'distante', 'conflictiva', 'violenta', 'ruptura'];

    const numero = (v) => {
      const n = Number(v);
      return Number.isFinite(n) && n > 1800 && n < 2200 ? Math.round(n) : null;
    };
    const texto = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

    const existentes = (Array.isArray(cuerpo?.personas) ? cuerpo.personas : [])
      .slice(0, 120)
      .map((p) => ({
        id: texto(p?.id, 64),
        iniciales: texto(p?.iniciales, 40),
        ano_nacimiento: numero(p?.ano_nacimiento),
        identidad: IDENTIDADES.includes(p?.identidad) ? p.identidad : 'no_especificado',
      }))
      .filter((p) => p.id);

    const vinculos = (Array.isArray(cuerpo?.relaciones) ? cuerpo.relaciones : [])
      .slice(0, 200)
      .map((r) => ({
        a: texto(r?.persona_a, 64),
        b: texto(r?.persona_b, 64),
        tipo: r?.tipo === 'emocional' ? 'emocional' : 'pareja',
        subtipo: texto(r?.subtipo, 20),
      }))
      .filter((r) => r.a && r.b);

    const esquema = {
      type: 'object',
      properties: {
        personas: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              ref: { type: 'string', description: 'Identificador corto nuevo (n1, n2…). Usa el id existente si la persona ya está en el genograma.' },
              iniciales: { type: 'string', description: 'Solo iniciales o seudónimo; vacío si no se sabe.' },
              edad: { type: 'number' },
              ano_nacimiento: { type: 'number' },
              identidad: { type: 'string', enum: IDENTIDADES },
              estado: { type: 'string', enum: ['vive', 'fallecido'] },
              ano_fallecimiento: { type: 'number' },
              paciente_identificado: { type: 'boolean' },
              cond_fisica: { type: 'boolean' },
              cond_fisica_nota: { type: 'string' },
              cond_mental: { type: 'boolean' },
              cond_mental_nota: { type: 'string' },
              cond_adicciones: { type: 'boolean' },
              cond_adicciones_nota: { type: 'string' },
              progenitor_a: { type: 'string', description: 'ref del padre' },
              progenitor_b: { type: 'string', description: 'ref de la madre' },
              duda: { type: 'boolean', description: 'true si algún dato es incierto o quedó vacío' },
            },
            required: ['ref'],
          },
        },
        parejas: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              a: { type: 'string' },
              b: { type: 'string' },
              subtipo: { type: 'string', enum: SUBTIPOS_PAREJA },
              ano_inicio: { type: 'number' },
              ano_fin: { type: 'number' },
            },
            required: ['a', 'b'],
          },
        },
        emocionales: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              a: { type: 'string' },
              b: { type: 'string' },
              subtipo: { type: 'string', enum: SUBTIPOS_EMOCIONAL },
              nota: { type: 'string' },
            },
            required: ['a', 'b'],
          },
        },
      },
      required: ['personas', 'parejas', 'emocionales'],
    };

    const prompt = [
      'Eres un asistente clínico que ayuda a construir genogramas familiares (simbología de McGoldrick).',
      'Recibes una descripción en español escrita por un psicólogo y, opcionalmente, el estado actual del genograma abierto.',
      'Devuelve SOLO el JSON del esquema: personas, parejas y relaciones emocionales que haya que AGREGAR al genograma.',
      'Reglas obligatorias:',
      '1. Usa el campo "ref" como identificador corto para cada persona nueva (n1, n2, n3…). Si te refieres a una persona que ya existe en el genograma, usa exactamente su "id" en "ref", en "a", en "b", en "progenitor_a" y en "progenitor_b", y NO la vuelvas a declarar como persona nueva.',
      '2. Nunca inventes datos. Si no conoces un dato (edad, año, identidad, condición), déjalo vacío (null o "") y pon "duda": true en esa persona.',
      '3. "iniciales" debe contener solo iniciales o seudónimo, nunca nombres completos.',
      '4. Identidad de género: usa "hombre", "mujer", "hombre_trans", "mujer_trans", "no_binario", "intersex" o "no_especificado". No deduzcas la identidad del rol familiar: si el texto dice "su madre", usa "mujer"; si dice "su padre", usa "hombre"; si solo dice "pareja" o "hijo", usa "no_especificado".',
      '5. "estado": "vive" o "fallecido" (con "ano_fallecimiento" si se menciona).',
      '6. Condiciones: marca cond_fisica, cond_mental y cond_adicciones con su nota breve en cond_*_nota (por ejemplo "diabetes", "depresión", "alcohol").',
      '7. "progenitor_a" y "progenitor_b": los ref/id de los padres de cada persona, cuando se conozcan.',
      '8. "parejas": vínculo de pareja entre dos personas, con subtipo matrimonio, union_libre, separacion o divorcio y los años mencionados (ano_inicio, ano_fin).',
      '9. "emocionales": relaciones significativas entre dos personas, con subtipo cercana, fusionada, distante, conflictiva, violenta o ruptura.',
      '10. Respeta el genograma existente: agrega solo lo que falta y enlaza a las personas existentes por su id.',
      '',
      `DESCRIPCIÓN DEL TERAPEUTA:\n${descripcion}`,
      '',
      `GENOGRAMA ACTUAL (JSON):\n${JSON.stringify({ personas: existentes, relaciones: vinculos })}`,
    ].join('\n');

    const brutoIA = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: esquema,
    });

    const personas = (Array.isArray(brutoIA?.personas) ? brutoIA.personas : [])
      .slice(0, 40)
      .map((p) => {
        const ref = texto(p?.ref, 64);
        if (!ref) return null;
        const ano = numero(p?.ano_nacimiento);
        const edad = Number.isFinite(Number(p?.edad)) ? Number(p.edad) : null;
        const estado = p?.estado === 'fallecido' ? 'fallecido' : 'vive';
        return {
          ref,
          iniciales: texto(p?.iniciales, 40),
          ano_nacimiento: ano || (edad ? new Date().getFullYear() - Math.round(edad) : null),
          estado,
          ano_fallecimiento: estado === 'fallecido' ? numero(p?.ano_fallecimiento) : null,
          identidad: IDENTIDADES.includes(p?.identidad) ? p.identidad : 'no_especificado',
          paciente_identificado: !!p?.paciente_identificado,
          cond_fisica: !!p?.cond_fisica,
          cond_fisica_nota: p?.cond_fisica ? texto(p?.cond_fisica_nota, 80) : '',
          cond_mental: !!p?.cond_mental,
          cond_mental_nota: p?.cond_mental ? texto(p?.cond_mental_nota, 80) : '',
          cond_adicciones: !!p?.cond_adicciones,
          cond_adicciones_nota: p?.cond_adicciones ? texto(p?.cond_adicciones_nota, 80) : '',
          progenitor_a_id: texto(p?.progenitor_a, 64) || null,
          progenitor_b_id: texto(p?.progenitor_b, 64) || null,
          duda: !!p?.duda || !texto(p?.iniciales, 40) || !(ano || edad),
        };
      })
      .filter(Boolean);

    const parejas = (Array.isArray(brutoIA?.parejas) ? brutoIA.parejas : [])
      .slice(0, 60)
      .map((r) => ({
        a: texto(r?.a, 64),
        b: texto(r?.b, 64),
        subtipo: SUBTIPOS_PAREJA.includes(r?.subtipo) ? r.subtipo : 'matrimonio',
        ano_inicio: numero(r?.ano_inicio),
        ano_fin: numero(r?.ano_fin),
      }))
      .filter((r) => r.a && r.b && r.a !== r.b);

    const emocionales = (Array.isArray(brutoIA?.emocionales) ? brutoIA.emocionales : [])
      .slice(0, 60)
      .map((r) => ({
        a: texto(r?.a, 64),
        b: texto(r?.b, 64),
        subtipo: SUBTIPOS_EMOCIONAL.includes(r?.subtipo) ? r.subtipo : 'cercana',
        nota: texto(r?.nota, 200),
      }))
      .filter((r) => r.a && r.b && r.a !== r.b);

    if (!personas.length && !parejas.length && !emocionales.length) {
      return Response.json({
        ok: false,
        motivo: 'vacio',
        mensaje: 'La IA no encontró personas nuevas en el texto. Intenta describir a la familia con más detalle; tu texto se conserva.',
      });
    }

    const usadasAhora = usadas + 1;
    await base44.entities.AjustesIA.update(ajustes.id, {
      solicitudes_fecha: hoy,
      solicitudes_hoy: usadasAhora,
    });

    return Response.json({
      ok: true,
      propuesta: { personas, parejas, emocionales },
      usadas: usadasAhora,
      limite: LIMITE_DIARIO,
    });
  } catch (error) {
    return Response.json({
      ok: false,
      motivo: 'fallo',
      mensaje: 'No pudimos generar la propuesta. Inténtalo de nuevo en un momento; tu texto se conserva.',
      detalle: error?.message || 'error',
    });
  }
}