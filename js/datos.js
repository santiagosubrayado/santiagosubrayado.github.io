// Capa de datos: misma interfaz para el modo de prueba (IndexedDB) y Supabase.
window.Datos = (() => {
  const C = window.CONFIG;
  // En tu computador, abrir con "?prueba" usa datos de muestra sin tocar la base real ("?prueba=no" lo apaga).
  const local = ["localhost", "127.0.0.1", ""].includes(location.hostname), q = new URLSearchParams(location.search);
  if (local && q.has("prueba")) sessionStorage.prueba = q.get("prueba") === "no" ? "" : "1";
  const conectado = !!(C.supabaseUrl && C.supabaseClave) && !(local && sessionStorage.prueba);
  const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);

  /* ---------- modo de prueba ---------- */
  let base;
  const abrir = () => base ||= new Promise((ok, mal) => {
    const p = indexedDB.open("mesa-del-fondo", 1);
    p.onupgradeneeded = () => p.result.createObjectStore("kv");
    p.onsuccess = () => ok(p.result);
    p.onerror = () => mal(p.error);
  });
  const leer = async t => {
    const db = await abrir();
    return new Promise((ok, mal) => {
      const r = db.transaction("kv").objectStore("kv").get(t);
      r.onsuccess = () => ok(r.result || structuredClone(window.EJEMPLOS[t]));
      r.onerror = () => mal(r.error);
    });
  };
  const escribir = async (t, filas) => {
    const db = await abrir();
    return new Promise((ok, mal) => {
      const tx = db.transaction("kv", "readwrite");
      tx.objectStore("kv").put(filas, t);
      tx.oncomplete = () => ok();
      tx.onerror = tx.onabort = () => mal(tx.error);
    });
  };
  const orden = filas => filas.sort((a, b) => (b.creado || "").localeCompare(a.creado || ""));

  const prueba = {
    listar: async t => orden(await leer(t)),
    guardar: async (t, o) => {
      const filas = await leer(t);
      const i = filas.findIndex(f => f.id === o.id);
      if (i >= 0) { filas[i] = { ...filas[i], ...o }; delete filas[i].ejemplo; }
      else filas.push({ ...o, id: nuevoId(), creado: new Date().toISOString() });
      await escribir(t, filas);
    },
    borrar: async (t, id) => {
      await escribir(t, (await leer(t)).filter(f => f.id !== id));
      if (t === "libros") await escribir("comentarios", (await leer("comentarios")).filter(c => c.libro_id !== id));
    },
    comentar: async c => prueba.guardar("comentarios", { ...c, aprobado: false }),
    aportar: async a => prueba.guardar("aportes", { ...a, aprobado: false }),
    subir: blob => new Promise((ok, mal) => {
      const r = new FileReader();
      r.onload = () => ok(r.result); r.onerror = () => mal(r.error);
      r.readAsDataURL(blob);
    }),
    sesion: async () => true, entrar: async () => {}, salir: async () => {}
  };

  /* ---------- Supabase ---------- */
  let cliente;
  const sb = () => cliente ||= new Promise((ok, mal) => {
    const s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js";
    s.onload = () => ok(window.supabase.createClient(C.supabaseUrl, C.supabaseClave));
    s.onerror = () => mal(new Error("No se pudo cargar la conexión con la base de datos."));
    document.head.append(s);
  });
  const revisar = ({ data, error }) => { if (error) throw new Error(error.message); return data; };

  const remoto = {
    listar: async t => revisar(await (await sb()).from(t).select("*").order("creado", { ascending: false })),
    guardar: async (t, o) => {
      const { id, creado, ejemplo, ...campos } = o;
      const tabla = (await sb()).from(t);
      const filas = revisar(id ? await tabla.update(campos).eq("id", id).select() : await tabla.insert(campos).select());
      if (!filas.length) throw new Error("No se guardó: tu cuenta no figura como administradora.");
    },
    borrar: async (t, id) => {
      const filas = revisar(await (await sb()).from(t).delete().eq("id", id).select());
      if (!filas.length) throw new Error("No se borró: tu cuenta no figura como administradora.");
    },
    comentar: async c => { revisar(await (await sb()).from("comentarios").insert(c)); },
    aportar: async a => { revisar(await (await sb()).from("aportes").insert(a)); },
    subir: async blob => {
      const s = (await sb()).storage.from("fotos"), ruta = nuevoId() + ".jpg";
      revisar(await s.upload(ruta, blob, { contentType: "image/jpeg" }));
      return s.getPublicUrl(ruta).data.publicUrl;
    },
    sesion: async () => !!(await (await sb()).auth.getSession()).data.session,
    entrar: async (email, password) => { revisar(await (await sb()).auth.signInWithPassword({ email, password })); },
    salir: async () => { await (await sb()).auth.signOut(); }
  };

  return { conectado, ...(conectado ? remoto : prueba) };
})();

/* ---------- utilidades compartidas ---------- */
window.U = {
  // Todo texto de la base pasa por aquí antes de entrar al HTML.
  esc: v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]),
  enlace: v => /^https?:\/\//i.test(v || "") ? U.esc(v) : "",
  imagen: v => /^(https:\/\/|data:image\/(jpeg|png|webp);base64,)/i.test(v || "") ? U.esc(v) : "",
  tazas: n => {
    n = Math.max(0, Math.min(5, +n || 0));
    return `<span class="tazas" role="img" aria-label="${n} de 5 tazas">${[1, 2, 3, 4, 5].map(i =>
      `<svg viewBox="0 0 24 20" class="${i <= n ? "llena" : ""}" aria-hidden="true"><path d="M3 3h14v8a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6z"/><path class="asa" d="M17 5h2a3 3 0 0 1 0 6h-2"/></svg>`).join("")}</span>`;
  },
  tono: s => [...String(s)].reduce((a, c) => (a * 33 + c.charCodeAt(0)) % 10007, 11) % 5,
  // Fondo y letra de tapas y lomos. El orden coincide con .t0 a .t4 en estilo.css.
  TAPAS: [["#d0193a", "#fff4e8"], ["#1f5f6b", "#ffe3a8"], ["#ffd98f", "#4a1a44"], ["#75356b", "#fff4e8"], ["#fff1e4", "#8f1f4d"]],
  // Tipos de aporte de la comunidad. "tapa" es el color de su tarjeta en TAPAS.
  APORTES: {
    opinion: { uno: "Opinión de un libro", varios: "Opiniones", tapa: 3, titulo: "Título del libro", detalle: "Autor o autora", texto: "¿Qué te pareció?", sub: a => a.detalle },
    libreria: { uno: "Librería", varios: "Librerías", tapa: 1, titulo: "Nombre de la librería", detalle: "Comuna", texto: "¿Por qué vale la pena ir?", sub: a => [a.direccion, a.detalle].filter(Boolean).join(", ") },
    cafe: { uno: "Café o lugar para leer", varios: "Cafés y lugares", tapa: 2, titulo: "Nombre del lugar", detalle: "Comuna", texto: "¿Cómo es leer ahí?", sub: a => [a.direccion, a.detalle].filter(Boolean).join(", ") },
    autor: { uno: "Autor o autora emergente", varios: "Autores emergentes", tapa: 4, titulo: "Nombre del autor o autora", detalle: "Una obra para comenzar (opcional)", texto: "¿Por qué hay que leerle?", sub: a => a.detalle ? "Para comenzar: " + a.detalle : "" }
  },
  // Cordillera en un lienzo de 1440 x 760. La luz viene del sol, a la derecha.
  paisaje: () => {
    const capas = [{ sol: [1165, 150, 74], f: "#fff0c4" }];
    const D = ps => "M" + ps.map(p => p.map(Math.round).join(" ")).join("L") + "Z";
    const entre = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    const cordon = (ps, f, nieve) => {
      capas.push({ d: D([...ps, [1440, 760], [0, 760]]), f });
      for (let i = 1; i < ps.length - 1; i += 2) {
        const [L, P, Rr] = [ps[i - 1], ps[i], ps[i + 1]];
        if (nieve) {
          const a = entre(P, L, .42), b = entre(P, Rr, .42), z = (k, dy) => { const q = entre(b, a, k); return [q[0], q[1] + dy]; };
          capas.push({ d: D([P, b, z(.22, -8), z(.4, 20), z(.55, -4), z(.75, 18), z(.88, -2), a]), f: "#fff4e8" });
        }
        const q = entre(L, P, .5);
        capas.push({ d: D([P, L, [q[0], L[1] + 46], [P[0] - 14, P[1] + (L[1] - P[1]) * .62], [P[0] + (Rr[0] - P[0]) * .1, P[1] + (L[1] - P[1]) * .36]]), f: "#4a1a4430" });
      }
    };
    cordon([[0, 450], [150, 405], [250, 452], [400, 372], [500, 425], [625, 322], [715, 372], [835, 236], [900, 292], [985, 196], [1085, 330], [1160, 278], [1255, 362], [1350, 306], [1440, 372]], "#e07f86", true);
    cordon([[0, 500], [130, 462], [290, 528], [455, 442], [610, 512], [775, 424], [905, 498], [1070, 414], [1215, 500], [1345, 444], [1440, 486]], "#b0507a");
    capas.push({ d: "M0 590C190 530 360 548 540 596S900 548 1100 584 1310 536 1440 560V760H0Z", f: "#5a2455" });
    return capas;
  },
  portada: l => U.imagen(l.portada)
    ? `<img class="portada" src="${U.imagen(l.portada)}" alt="Portada de ${U.esc(l.titulo)}" loading="lazy">`
    : `<span class="portada tapa t${U.tono(l.titulo)}"><b>${U.esc(l.titulo)}</b><i>${U.esc(l.autor)}</i></span>`
};
