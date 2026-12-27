{
  const { esc, enlace, imagen, tazas, portada } = U, C = window.CONFIG;
  const $ = id => document.getElementById(id);
  let libros = [], lugares = [], comentarios = [];

  document.title = C.nombre;
  document.querySelectorAll("[data-nombre]").forEach(e => {
    const p = C.nombre.trim().split(/\s+/), s = document.createElement("span");
    s.className = "trazo"; s.textContent = p.pop();
    e.replaceChildren(p.length ? p.join(" ") + " " : "", s);
  });
  document.querySelectorAll("[data-frase]").forEach(e => e.textContent = C.frase);
  if (C.correo) document.querySelectorAll("[data-correo]").forEach(e => {
    e.href = "mailto:" + C.correo; e.textContent = C.correo; e.hidden = false;
    const li = e.closest("li"); if (li) li.hidden = false;
  });
  if (C.instagram) {
    $("ig").href = "https://www.instagram.com/" + encodeURIComponent(C.instagram) + "/";
    ($("ig").querySelector("span") || $("ig")).textContent = "Instagram @" + C.instagram; $("ig").hidden = false;
  }

  /* ---------- libros ---------- */
  const normal = s => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const opciones = (vals, todos) => `<option value="">${todos}</option>` + vals.map(v => `<option>${esc(v)}</option>`).join("");

  function pintarLibros() {
    const q = normal($("buscar").value), a = $("f-anio").value, g = $("f-genero").value, r = $("f-reco").checked;
    const v = libros.filter(l => (!q || normal(l.titulo + " " + l.autor).includes(q)) && (!a || String(l.anio) === a) && (!g || l.genero === g) && (!r || l.recomendado));
    $("cuenta").textContent = v.length === 1 ? "1 libro" : v.length + " libros";
    $("estante").innerHTML = v.map(l => `<button class="libro" data-id="${esc(l.id)}">${portada(l)}
      <strong>${esc(l.titulo)}</strong><small>${esc(l.autor)}, leído en ${esc(l.anio)}</small>${tazas(l.puntaje)}
      ${l.recomendado ? '<span class="sello">Recomendado</span>' : ""}</button>`).join("")
      || `<p class="vacio">${libros.length ? "Ningún libro coincide con la búsqueda. Prueba con otro año o género." : "El estante está esperando su primer libro."}</p>`;
  }

  /* ---------- portada: cordillera y ciudad de libros ---------- */
  $("paisaje").innerHTML = U.paisaje().map(c => c.sol ? `<circle cx="${c.sol[0]}" cy="${c.sol[1]}" r="${c.sol[2]}" fill="${c.f}"/>` : `<path d="${c.d}" fill="${c.f}"/>`).join("");

  function pintarCiudad() {
    const lomos = [], cola = [...libros], relleno = i => `<span class="lomo t${(i * 3 + 1) % 5}" style="width:${26 + i * 17 % 30}px;height:${88 + i * 67 % 120}px" aria-hidden="true"></span>`;
    for (let i = 0; i < 60 || cola.length; i++) {
      const l = i % 2 === 0 ? cola.shift() : null;
      lomos.push(l ? `<button class="lomo t${U.tono(l.titulo)}" data-id="${esc(l.id)}" style="width:${48 + l.titulo.length * 7 % 18}px;height:${Math.max(150, Math.min(330, l.titulo.length * 9.8 + 74))}px" aria-label="Ver reseña de ${esc(l.titulo)}"><span>${esc(l.titulo)}</span></button>` : relleno(i));
    }
    $("ciudad").innerHTML = lomos.join("");
  }

  function pintarDestacado() {
    const l = libros.find(x => x.recomendado) || libros[0];
    $("destacado").innerHTML = l ? `<div class="destacado">${portada(l)}<div><p class="sello">Para leer ahora</p><h2>${esc(l.titulo)}</h2>
      <p>${esc(l.autor)}</p>${tazas(l.puntaje)}${l.recomendado_para ? `<p>Ideal para: ${esc(l.recomendado_para)}</p>` : ""}
      <p><button class="boton claro" data-id="${esc(l.id)}">Leer reseña</button></p></div></div>` : `<p class="frase">Muy pronto, la primera recomendación.</p>`;
  }

  function abrirFicha(id) {
    const l = libros.find(x => String(x.id) === id); if (!l) return;
    const cs = comentarios.filter(c => c.libro_id === l.id && c.aprobado);
    $("ficha-cuerpo").innerHTML = `<button class="cerrar" aria-label="Cerrar">×</button><div class="detalle">${portada(l)}<div>
      <h2 id="ficha-titulo">${esc(l.titulo)}</h2><p>${esc([l.autor, l.genero, "leído en " + l.anio].filter(Boolean).join(", "))}</p>${tazas(l.puntaje)}
      ${l.cita ? `<blockquote>«${esc(l.cita)}»</blockquote>` : ""}<p class="resena">${esc(l.resena)}</p>
      ${l.recomendado_para ? `<p><strong>Ideal para:</strong> ${esc(l.recomendado_para)}</p>` : ""}
      <h3>Comentarios</h3>${cs.map(c => `<div class="comentario"><strong>${esc(c.nombre)}</strong><p>${esc(c.texto)}</p></div>`).join("") || "<p>Todavía no hay comentarios.</p>"}
      <form class="f-comentario"><label>Tu nombre<input name="nombre" id="c-nombre" required maxlength="60" autocomplete="nickname"></label>
      <label>Tu comentario<textarea name="texto" id="c-texto" required maxlength="1500"></textarea></label>
      <div class="trampa" aria-hidden="true"><label>No llenar<input name="web" tabindex="-1" autocomplete="off"></label></div>
      <button class="boton">Enviar comentario</button><p class="estado" role="status"></p></form></div></div>`;
    const f = $("ficha-cuerpo").querySelector("form"), estado = f.querySelector(".estado"), b = f.querySelector(".boton");
    f.onsubmit = async e => {
      e.preventDefault();
      const nombre = f.nombre.value.trim(), texto = f.texto.value.trim();
      if (!nombre || !texto) { estado.textContent = "Escribe tu nombre y un comentario."; return; }
      b.disabled = true;
      try {
        if (!f.web.value) await Datos.comentar({ libro_id: l.id, nombre, texto });
        f.reset(); estado.textContent = "Gracias. Tu comentario aparecerá cuando sea aprobado.";
      } catch { estado.textContent = "No se pudo enviar. Revisa tu conexión e inténtalo otra vez."; }
      b.disabled = false;
    };
    $("ficha").showModal();
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("button[data-id]"); if (b) abrirFicha(b.dataset.id);
    if (e.target.closest("[data-compartir]")) $("compartir").showModal();
    if (e.target.tagName === "DIALOG" || e.target.closest(".cerrar")) e.target.closest("dialog").close();
  });
  ["buscar", "f-anio", "f-genero", "f-reco"].forEach(i => $(i).addEventListener("input", pintarLibros));

  /* ---------- comunidad ---------- */
  const A = U.APORTES, mapa = (...partes) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent([...partes, "Chile"].filter(Boolean).join(", "));
  let aportes = [], filtro = "", tope = 9;

  function pintarAportes() {
    const todos = aportes.filter(a => a.aprobado && A[a.tipo]), v = todos.filter(a => !filtro || a.tipo === filtro);
    $("filtro-aportes").hidden = !todos.length;
    $("filtro-aportes").innerHTML = [["", "Todo"], ...Object.entries(A).map(([k, t]) => [k, t.varios])].map(([k, n]) => `<button data-filtro="${k}" aria-pressed="${k === filtro}">${n}</button>`).join("");
    $("lista-aportes").innerHTML = v.slice(0, tope).map(a => {
      const t = A[a.tipo], lugar = a.tipo === "cafe" || a.tipo === "libreria", web = enlace(a.enlace);
      return `<article class="aporte t${t.tapa}"><p class="tipo">${t.uno}</p><h3>${esc(a.titulo)}</h3>${t.sub(a) ? `<p>${esc(t.sub(a))}</p>` : ""}${a.puntaje ? tazas(a.puntaje) : ""}
        <p class="resena">${esc(a.texto)}</p>${a.datos?.length ? `<p>${esc(a.datos.join(" · "))}</p>` : ""}
        ${lugar || web ? `<p class="enlaces">${lugar ? `<a href="${esc(mapa(a.titulo, a.direccion, a.detalle))}" target="_blank" rel="noopener">Cómo llegar</a>` : ""}${web ? `<a href="${web}" target="_blank" rel="noopener nofollow ugc">Visitar enlace</a>` : ""}</p>` : ""}
        <p class="firma">${a.tipo === "opinion" ? "Opina" : "Recomienda"} <strong>${esc(a.nombre)}</strong></p></article>`;
    }).join("") || `<p class="vacio">${todos.length ? "Todavía no hay aportes de este tipo. ¿Te animas con el primero?" : "Un libro, una librería, un café, alguien que recién publica. La primera recomendación puede ser la tuya."}</p>`;
    $("mas-aportes").hidden = v.length <= tope;
  }
  $("filtro-aportes").onclick = e => {
    const b = e.target.closest("[data-filtro]"); if (!b) return;
    filtro = b.dataset.filtro; tope = 9; pintarAportes();
    $("filtro-aportes").querySelector(`[data-filtro="${filtro}"]`).focus();
  };
  $("mas-aportes").onclick = () => { tope += 9; pintarAportes(); };

  {
    const f = $("f-aporte"), estado = f.querySelector(".estado"), b = f.querySelector(".boton");
    $("a-tipos").insertAdjacentHTML("beforeend", Object.entries(A).map(([k, t], i) => `<label class="t${t.tapa}"><input type="radio" name="tipo" value="${k}" ${i ? "" : "checked"}>${t.uno}</label>`).join(""));
    const adaptar = () => {
      const k = f.elements.tipo.value, t = A[k];
      ["titulo", "detalle", "texto"].forEach(c => $("a-et-" + c).textContent = t[c]);
      f.elements.detalle.required = k !== "autor";
      // Lo que no corresponde al tipo se oculta y no se envía ni se valida.
      f.querySelectorAll("[data-para]").forEach(e => {
        e.hidden = !e.dataset.para.split(" ").includes(k);
        (e.matches("fieldset") ? [e] : e.querySelectorAll("input, select")).forEach(i => i.disabled = e.hidden);
      });
    };
    $("a-tipos").onchange = () => { estado.textContent = ""; adaptar(); };
    adaptar();
    f.onsubmit = async e => {
      e.preventDefault();
      const d = new FormData(f), v = c => (d.get(c) || "").trim();
      const a = { tipo: v("tipo"), titulo: v("titulo"), detalle: v("detalle"), texto: v("texto"), puntaje: +v("puntaje") || null, direccion: v("direccion"), enlace: v("enlace"), datos: d.getAll("datos"), nombre: v("nombre") };
      if (!a.titulo || !a.texto || !a.nombre) { estado.textContent = "Completa el nombre, tu recomendación y tu firma."; return; }
      b.disabled = true; estado.textContent = "Enviando…";
      try {
        if (!v("web")) await Datos.aportar(a);
        f.reset(); f.elements.tipo.value = a.tipo; adaptar();
        estado.textContent = "Gracias. Tu aporte aparecerá cuando lo hayamos revisado.";
      } catch (e) { console.error(e); estado.textContent = "No se pudo enviar. Tu texto sigue aquí: inténtalo de nuevo en unos minutos."; }
      b.disabled = false;
    };
    // El enlace del perfil de Instagram puede terminar en #comparte para abrir el formulario.
    if (location.hash === "#comparte") $("compartir").showModal();
  }

  /* ---------- lugares ---------- */
  // Ilustración mientras el lugar no tenga foto propia.
  const escena = tipo => tipo === "Biblioteca"
    ? `<svg class="escena" viewBox="0 0 320 180" aria-hidden="true"><path fill="#1f5f6b" d="M0 0h320v180H0z"/>${[[18, 104, 22, "#ffe3a8"], [42, 84, 28, "#d0193a"], [72, 112, 18, "#f7a58b"], [92, 94, 30, "#fff4e8"], [124, 74, 20, "#4a1a44"], [146, 100, 26, "#f7a58b"], [204, 90, 24, "#fff4e8"], [230, 108, 32, "#d0193a"], [264, 80, 20, "#ffe3a8"], [286, 98, 24, "#75356b"]].map(([x, h, w, c]) => `<path fill="${c}" d="M${x} ${152 - h}h${w}v${h}h-${w}z"/><path fill="#0002" d="M${x} ${152 - h}h5v${h}h-5z"/>`).join("")}<path fill="#4a1a44" d="M0 152h320v28H0z"/></svg>`
    : `<svg class="escena" viewBox="0 0 320 180" aria-hidden="true"><path fill="#f7a58b" d="M0 0h320v180H0z"/><circle cx="150" cy="44" r="20" fill="#fff0c4"/><path fill="#b0507a" d="M0 104l46-38 34 26 46-52 44 48 34-24 52 46 28-20 36 30v40H0z"/><path fill="#fff4e8" d="M126 40l-20 23 10-3 10 9 10-7 11 2z"/><path fill="#4a1a44" opacity=".2" d="M126 40L80 92l22 22 18-30zM46 66L0 104l24 18 18-26z"/><path fill="#4a1a44" d="M0 138h320v42H0z"/><path fill="#d0193a" d="M42 118h122v12H42z"/><path fill="#fff4e8" d="M48 130h116v8H48z"/><path fill="#1f5f6b" d="M52 104h106v14H52z"/><path fill="#fff4e8" d="M212 84h62v28a28 28 0 0 1-28 28h-6a28 28 0 0 1-28-28z"/><path fill="#f3cdb4" d="M212 84h16v28c0 12 3 22 12 28a28 28 0 0 1-28-28z"/><path fill="none" stroke="#fff4e8" stroke-width="7" d="M274 92h8a12 12 0 0 1 0 24h-9"/><path fill="none" stroke="#fff4e8" stroke-width="5" stroke-linecap="round" d="M232 70c-8-10 8-16 0-28M252 70c-8-10 8-16 0-28"/></svg>`;

  const pintarLugares = () => $("lista-lugares").innerHTML = lugares.map(l => {
    return `<article class="lugar">${imagen(l.foto) ? `<img src="${imagen(l.foto)}" alt="${esc(l.nombre)}" loading="lazy">` : escena(l.tipo)}<div>
      <h3>${esc(l.nombre)}</h3><p class="tipo">${esc(l.tipo)} en ${esc(l.comuna)}</p><p>${esc(l.descripcion)}</p><p>${esc(l.direccion)}</p>
      ${l.visitado ? '<p class="sello">Leí aquí</p>' : ""}
      <p class="enlaces"><a href="${esc(mapa(l.nombre, l.direccion, l.comuna))}" target="_blank" rel="noopener">Cómo llegar</a>${enlace(l.enlace) ? `<a href="${enlace(l.enlace)}" target="_blank" rel="noopener">Sitio del lugar</a>` : ""}</p></div></article>`;
  }).join("") || '<p class="vacio">Pronto habrá lugares para recomendar.</p>';

  /* ---------- noticias ---------- */
  const N = window.NOTICIAS || { items: [] };
  const fecha = f => { const d = new Date(f); return isNaN(d) ? "" : d.toLocaleDateString("es-CL", { day: "numeric", month: "long" }); };
  if (N.actualizado) $("actualizado").textContent = "Actualizadas el " + fecha(N.actualizado);
  $("lista-noticias").innerHTML = ["Libros y cultura", "Actualidad"].map(s => {
    const n = N.items.filter(i => i.seccion === s && enlace(i.enlace));
    return `<div><h3>${s}</h3><ul>${n.map(i => `<li><a href="${enlace(i.enlace)}" target="_blank" rel="noopener">${esc(i.titulo)}<small>${esc([i.fuente, fecha(i.fecha)].filter(Boolean).join(", "))}</small></a></li>`).join("") || "<li>Sin titulares por ahora.</li>"}</ul></div>`;
  }).join("");

  /* ---------- carga ---------- */
  Datos.listar("aportes").then(a => { aportes = a; pintarAportes(); }, e => {
    console.error(e); $("lista-aportes").innerHTML = '<p class="vacio">No se pudieron cargar los aportes. Recarga la página en unos minutos.</p>';
  });
  (async () => {
    try {
      let fotos;
      [libros, lugares, fotos, comentarios] = await Promise.all(["libros", "lugares", "fotos", "comentarios"].map(t => Datos.listar(t)));
      $("f-anio").innerHTML = opciones([...new Set(libros.map(l => l.anio))].sort((a, b) => b - a), "Todos");
      $("f-genero").innerHTML = opciones([...new Set(libros.map(l => l.genero).filter(Boolean))].sort(), "Todos");
      $("aviso-ejemplo").hidden = !libros.some(l => l.ejemplo);
      pintarLibros(); pintarDestacado(); pintarCiudad(); pintarLugares();
      $("galeria").innerHTML = fotos.filter(f => imagen(f.imagen)).map(f => `<figure><img src="${imagen(f.imagen)}" alt="${esc(f.pie || "Fotografía de lectura")}" loading="lazy"><figcaption>${esc([f.pie, f.lugar].filter(Boolean).join(". "))}</figcaption></figure>`).join("")
        || '<p class="vacio">Un libro, una mesa, una banca de parque. Las primeras fotografías llegarán pronto.</p>';
    } catch (e) {
      console.error(e);
      $("estante").innerHTML = '<p class="vacio">No se pudieron cargar los libros. Recarga la página en unos minutos.</p>';
    }
  })();
}
