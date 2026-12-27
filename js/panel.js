{
  const { esc, imagen } = U, app = document.getElementById("app"), salir = document.getElementById("salir");
  const anio = new Date().getFullYear();

  // [campo, etiqueta, tipo, opciones]
  const TABLAS = {
    libros: { nombre: "Libros", uno: "libro", titulo: f => f.titulo, sub: f => `${f.autor}, ${f.anio}${f.ejemplo ? " (ejemplo)" : ""}`, img: "portada", campos: [
      ["titulo", "Título", "text", { required: 1, maxlength: 200 }], ["autor", "Autor o autora", "text", { required: 1, maxlength: 200 }],
      ["anio", "Año en que lo leíste", "number", { required: 1, min: 1950, max: anio + 1, value: anio - 1 }], ["genero", "Género", "text", { maxlength: 60, placeholder: "Novela, poesía, ensayo…" }],
      ["puntaje", "Tazas (1 a 5)", "number", { required: 1, min: 1, max: 5, value: 4 }], ["resena", "Tu comentario", "area", {}], ["cita", "Una cita breve", "text", { maxlength: 300 }],
      ["recomendado", "Lo recomiendo", "check"], ["recomendado_para", "Ideal para", "text", { maxlength: 200 }], ["portada", "Portada", "foto"]] },
    lugares: { nombre: "Lugares", uno: "lugar", titulo: f => f.nombre, sub: f => `${f.tipo}, ${f.comuna}`, img: "foto", campos: [
      ["nombre", "Nombre", "text", { required: 1, maxlength: 200 }], ["tipo", "Tipo", "select", ["Café", "Café literario", "Librería", "Biblioteca", "Parque o plaza", "Otro"]],
      ["comuna", "Comuna", "text", { required: 1, maxlength: 80 }], ["direccion", "Dirección", "text", { maxlength: 200 }], ["descripcion", "Por qué leer ahí", "area", {}],
      ["enlace", "Sitio web o Instagram del lugar", "url", { placeholder: "https://" }], ["visitado", "Ya leí en este lugar", "check"], ["foto", "Fotografía", "foto"]] },
    fotos: { nombre: "Fotos", uno: "foto", titulo: f => f.pie || "Sin descripción", sub: f => f.lugar || "", img: "imagen", campos: [
      ["imagen", "Fotografía", "foto", { required: 1 }], ["pie", "Descripción", "text", { required: 1, maxlength: 300 }], ["lugar", "Lugar", "text", { maxlength: 200 }]] }
  };

  // Reduce la foto y, al redibujarla, elimina metadatos como la ubicación GPS.
  async function reducir(archivo) {
    let bmp;
    try { bmp = await createImageBitmap(archivo); } catch { throw new Error("No se pudo leer esa imagen. Usa JPG, PNG o WebP."); }
    const k = Math.min(1, 1400 / Math.max(bmp.width, bmp.height)), c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(bmp, 0, 0, c.width, c.height);
    return new Promise((ok, mal) => c.toBlob(b => b ? ok(b) : mal(new Error("No se pudo procesar la imagen.")), "image/jpeg", .84));
  }

  const campo = ([n, et, tipo, o = {}], f) => {
    const id = "p-" + n, v = f[n] ?? o.value ?? "";
    if (tipo === "check") return `<label class="marca-check"><input type="checkbox" id="${id}" name="${n}" ${v ? "checked" : ""}> ${et}</label>`;
    if (tipo === "area") return `<label>${et}<textarea id="${id}" name="${n}" maxlength="8000">${esc(v)}</textarea></label>`;
    if (tipo === "select") return `<label>${et}<select id="${id}" name="${n}">${o.map(x => `<option ${x === v ? "selected" : ""}>${x}</option>`).join("")}</select></label>`;
    if (tipo === "foto") return `<label>${et}${v ? " (elige otra para reemplazarla)" : ""}<input type="file" id="${id}" name="${n}" accept="image/jpeg,image/png,image/webp" ${o.required && !v ? "required" : ""}></label>`;
    return `<label>${et}<input type="${tipo}" id="${id}" name="${n}" value="${esc(v)}" ${Object.entries(o).filter(([k]) => k !== "value").map(([k, x]) => k === "required" ? k : `${k}="${esc(x)}"`).join(" ")}></label>`;
  };

  const decir = (t, mal) => { const e = document.getElementById("estado"); if (e) { e.textContent = t; e.classList.toggle("mal", !!mal); } };
  const intentar = async fn => { try { await fn(); } catch (e) { console.error(e); decir(e.message || "Algo falló. Inténtalo otra vez.", true); } };

  async function vistaTabla(caja, t, editar = {}, mensaje = "") {
    const T = TABLAS[t], filas = await Datos.listar(t);
    caja.innerHTML = `<div class="dos"><form class="caja" id="form"><h2>${editar.id ? "Editar" : "Agregar"} ${T.uno}</h2>${T.campos.map(c => campo(c, editar)).join("")}
      <div class="acciones"><button class="boton">Guardar</button>${editar.id ? '<button type="button" class="boton claro" id="cancelar">Cancelar</button>' : ""}</div><p class="estado" id="estado" role="status">${esc(mensaje)}</p></form>
      <section class="caja"><h2>Publicados (${filas.length})</h2><div>${filas.map(f => `<div class="fila">${imagen(f[T.img]) ? `<img src="${imagen(f[T.img])}" alt="">` : ""}<div>${esc(T.titulo(f))}<small>${esc(T.sub(f))}</small></div>
      <button data-editar="${esc(f.id)}">Editar</button><button class="peligro" data-borrar="${esc(f.id)}">Borrar</button></div>`).join("") || "<p>Todavía no hay nada aquí.</p>"}</div>
      ${filas.some(f => f.ejemplo) ? '<button class="boton claro" id="sin-ejemplos">Borrar todos los ejemplos</button>' : ""}
      ${t === "lugares" && !filas.length ? '<button class="boton claro" id="sugeridos">Cargar lugares sugeridos</button>' : ""}</section></div>`;

    const form = caja.querySelector("#form");
    form.onsubmit = e => {
      e.preventDefault();
      const boton = form.querySelector(".boton"); boton.disabled = true; decir("Guardando…");
      intentar(async () => {
        const o = editar.id ? { id: editar.id } : {};
        for (const [n, , tipo] of T.campos) {
          const el = form.elements[n];
          if (tipo === "check") o[n] = el.checked;
          else if (tipo === "number") o[n] = Number(el.value);
          else if (tipo === "foto") { if (el.files[0]) o[n] = await Datos.subir(await reducir(el.files[0])); else if (!editar.id) o[n] = ""; }
          else o[n] = el.value.trim();
        }
        await Datos.guardar(t, o);
        await vistaTabla(caja, t, {}, "Guardado.");
      }).finally(() => boton.disabled = false);
    };
    caja.querySelector("#cancelar")?.addEventListener("click", () => vistaTabla(caja, t));
    caja.querySelector("#sin-ejemplos")?.addEventListener("click", () => intentar(async () => {
      for (const f of filas.filter(f => f.ejemplo)) await Datos.borrar(t, f.id);
      await vistaTabla(caja, t, {}, "Ejemplos borrados.");
    }));
    caja.querySelector("#sugeridos")?.addEventListener("click", () => intentar(async () => {
      for (const { id, creado, ...l } of [...EJEMPLOS.lugares].reverse()) await Datos.guardar(t, l);
      await vistaTabla(caja, t, {}, "Lugares cargados.");
    }));
    caja.querySelectorAll("[data-editar]").forEach(b => b.onclick = async () => { await vistaTabla(caja, t, filas.find(f => String(f.id) === b.dataset.editar)); caja.scrollIntoView(); });
    caja.querySelectorAll("[data-borrar]").forEach(b => b.onclick = () => {
      const f = filas.find(f => String(f.id) === b.dataset.borrar);
      if (confirm(`¿Borrar "${T.titulo(f)}"? No se puede deshacer.`)) intentar(async () => { await Datos.borrar(t, f.id); await vistaTabla(caja, t, {}, "Borrado."); });
    });
  }

  async function vistaComentarios(caja) {
    const [cs, libros] = await Promise.all([Datos.listar("comentarios"), Datos.listar("libros")]);
    const grupo = (tit, filas) => `<section class="caja"><h2>${tit} (${filas.length})</h2><div>${filas.map(c => `<div class="fila"><div><strong>${esc(c.nombre)}</strong> sobre ${esc(libros.find(l => l.id === c.libro_id)?.titulo || "un libro borrado")}<br>${esc(c.texto)}</div>
      ${c.aprobado ? "" : `<button data-ok="${esc(c.id)}">Aprobar</button>`}<button class="peligro" data-no="${esc(c.id)}">Borrar</button></div>`).join("") || "<p>Nada por aquí.</p>"}</div></section>`;
    caja.innerHTML = `<p class="estado" id="estado" role="status"></p><div class="dos" style="grid-template-columns:1fr">${grupo("Por revisar", cs.filter(c => !c.aprobado))}${grupo("Aprobados", cs.filter(c => c.aprobado))}</div>`;
    caja.querySelectorAll("[data-ok]").forEach(b => b.onclick = () => intentar(async () => { await Datos.guardar("comentarios", { id: b.dataset.ok, aprobado: true }); await vistaComentarios(caja); contar(); }));
    caja.querySelectorAll("[data-no]").forEach(b => b.onclick = () => { if (confirm("¿Borrar este comentario?")) intentar(async () => { await Datos.borrar("comentarios", b.dataset.no); await vistaComentarios(caja); contar(); }); });
  }

  async function vistaAportes(caja) {
    const as = await Datos.listar("aportes");
    const fila = a => {
      const t = U.APORTES[a.tipo] || { uno: a.tipo, sub: () => "" }, web = U.enlace(a.enlace);
      return `<div class="fila aporte-fila"><div><small>${esc(t.uno)}${a.ejemplo ? " (ejemplo)" : ""}</small><strong>${esc(a.titulo)}</strong>${t.sub(a) ? `<br>${esc(t.sub(a))}` : ""}${a.puntaje ? `<br>${esc(a.puntaje)} de 5 tazas` : ""}
        <p class="resena">${esc(a.texto)}</p>${a.datos?.length ? `<p>${esc(a.datos.join(", "))}</p>` : ""}${web ? `<p>Enlace: <a href="${web}" target="_blank" rel="noopener nofollow">${web}</a></p>` : ""}<small>Enviado por ${esc(a.nombre)}</small></div>
        <button data-ok="${esc(a.id)}" data-valor="${a.aprobado ? "" : "1"}">${a.aprobado ? "Ocultar" : "Aprobar"}</button><button class="peligro" data-no="${esc(a.id)}">Borrar</button></div>`;
    };
    const grupo = (tit, filas) => `<section class="caja"><h2>${tit} (${filas.length})</h2><div>${filas.map(fila).join("") || "<p>Nada por aquí.</p>"}</div></section>`;
    caja.innerHTML = `<p class="estado" id="estado" role="status"></p><div class="dos" style="grid-template-columns:1fr">${grupo("Por revisar", as.filter(a => !a.aprobado))}${grupo("Publicados", as.filter(a => a.aprobado))}</div>`;
    const recargar = async () => { await vistaAportes(caja); contar(); };
    caja.querySelectorAll("[data-ok]").forEach(b => b.onclick = () => intentar(async () => { await Datos.guardar("aportes", { id: b.dataset.ok, aprobado: !!b.dataset.valor }); await recargar(); }));
    caja.querySelectorAll("[data-no]").forEach(b => b.onclick = () => { if (confirm("¿Borrar este aporte? No se puede deshacer.")) intentar(async () => { await Datos.borrar("aportes", b.dataset.no); await recargar(); }); });
  }

  // Muestra en cada pestaña cuántos envíos esperan revisión.
  const contar = () => [["aportes", "Comunidad"], ["comentarios", "Comentarios"]].forEach(([t, n]) => Datos.listar(t).then(fs => {
    const b = app.querySelector(`[data-tab="${t}"]`), p = fs.filter(f => !f.aprobado).length;
    if (b) b.textContent = p ? `${n} (${p} por revisar)` : n;
  }, console.error));

  function panel() {
    const tabs = { ...Object.fromEntries(Object.entries(TABLAS).map(([k, t]) => [k, t.nombre])), aportes: "Comunidad", comentarios: "Comentarios", instagram: "Instagram" };
    salir.hidden = !Datos.conectado;
    app.innerHTML = `${Datos.conectado ? "" : '<p class="modo"><strong>Modo de prueba.</strong> Lo que guardes queda solo en este navegador. Para publicar de verdad, conecta la base de datos siguiendo LEEME.md.</p>'}
      <div class="pestanas">${Object.entries(tabs).map(([k, n]) => `<button data-tab="${k}" aria-pressed="false">${n}</button>`).join("")}</div><div id="vista"></div>`;
    const ir = k => {
      app.querySelectorAll("[data-tab]").forEach(b => b.setAttribute("aria-pressed", b.dataset.tab === k));
      // Un contenedor nuevo por pestaña evita que una carga lenta pise a la siguiente.
      const caja = document.createElement("div"); document.getElementById("vista").replaceChildren(caja);
      const v = k === "aportes" ? vistaAportes(caja) : k === "comentarios" ? vistaComentarios(caja) : k === "instagram" ? Instagram.vista(caja) : vistaTabla(caja, k);
      v.catch(e => { console.error(e); caja.innerHTML = `<p class="estado mal">No se pudo cargar: ${esc(e.message)}</p>`; });
    };
    app.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => ir(b.dataset.tab));
    ir("libros"); contar();
  }

  function ingreso() {
    salir.hidden = true;
    app.innerHTML = `<form class="caja ingreso"><h2>Entrar al panel</h2><label>Correo<input type="email" id="correo" required autocomplete="username"></label>
      <label>Contraseña<input type="password" id="clave" required autocomplete="current-password"></label><label class="marca-check"><input type="checkbox" id="ver-clave"> Mostrar contraseña</label><button class="boton">Entrar</button><p class="estado" id="estado" role="status"></p></form>`;
    document.getElementById("ver-clave").onchange = e => { document.getElementById("clave").type = e.target.checked ? "text" : "password"; };
    app.querySelector("form").onsubmit = e => {
      e.preventDefault(); decir("Entrando…");
      Datos.entrar(document.getElementById("correo").value.trim(), document.getElementById("clave").value).then(panel, e => { console.error(e); decir(/invalid login/i.test(e.message) ? "El correo o la contraseña no coinciden. Marca «Mostrar contraseña» para revisarla." : /not confirmed/i.test(e.message) ? "Falta confirmar este correo en Supabase." : "No se pudo entrar: " + e.message, true); });
    };
  }
  salir.onclick = async e => { e.preventDefault(); await Datos.salir(); ingreso(); };
  Datos.sesion().then(s => s ? panel() : ingreso()).catch(e => { app.innerHTML = `<p class="estado mal">${esc(e.message)}</p>`; });
}
