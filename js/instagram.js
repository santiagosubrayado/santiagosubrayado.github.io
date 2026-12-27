// Crea imágenes para Instagram con la misma identidad del sitio.
window.Instagram = (() => {
  const { esc } = U;
  const K = { papel: "#fff8f1", sol: "#ffd98f", noche: "#4a1a44", ciruela: "#75356b", rojo: "#d0193a", vivo: "#ff5a70" };
  let misLibros = [];
  const T = "Gloock, Georgia, serif", TT = T, S = '"Instrument Sans", "Segoe UI", sans-serif';

  const cargar = src => new Promise(ok => {
    if (!src) return ok(null);
    const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src;
  });

  function lineas(x, texto, ancho) {
    const r = []; let l = "";
    for (const p of String(texto).split(/\s+/)) { const n = l ? l + " " + p : p; if (x.measureText(n).width > ancho && l) { r.push(l); l = p; } else l = n; }
    return l ? [...r, l] : r;
  }
  // Escribe achicando la letra hasta que quepa. Devuelve dónde termina.
  function escribir(x, texto, { px, py, ancho, alto, max, min = 26, fuente = T, color, estilo = "" }) {
    let t = max, ls;
    for (; ; t -= 2) {
      x.font = `${estilo} ${t}px ${fuente}`; ls = lineas(x, texto, ancho);
      if (t <= min || (ls.length * t * 1.14 <= alto && ls.every(l => x.measureText(l).width <= ancho))) break;
    }
    const caben = Math.max(1, Math.floor(alto / (t * 1.14)));
    if (ls.length > caben) { ls = ls.slice(0, caben); ls[caben - 1] = ls[caben - 1].replace(/[.,;:]?$/, "…"); }
    x.fillStyle = color; x.textBaseline = "top";
    ls.forEach((l, i) => x.fillText(l, px, py + i * t * 1.14));
    const fin = py + ls.length * t * 1.14;
    x.ultima = { ancho: x.measureText(ls[ls.length - 1] || "").width, fin, t };
    return fin;
  }
  // El sello de la marca: un trazo de lápiz de ida y vuelta.
  function trazo(x, a, b, w, grosor, color) {
    x.save(); x.strokeStyle = color; x.lineWidth = grosor; x.lineCap = x.lineJoin = "round"; x.beginPath();
    x.moveTo(a, b); x.bezierCurveTo(a + w * .3, b - grosor, a + w * .7, b - grosor, a + w, b - grosor * .4);
    x.bezierCurveTo(a + w * .65, b, a + w * .35, b + grosor * .6, a + w * .13, b + grosor * 1.7);
    x.bezierCurveTo(a + w * .4, b + grosor, a + w * .65, b + grosor, a + w * .87, b + grosor * 1.5); x.stroke(); x.restore();
  }
  function subrayar(x, px, color) { const u = x.ultima, g = Math.max(6, u.t * .085); trazo(x, px, u.fin + g * 1.1, u.ancho, g, color); return u.fin + g * 3.6; }
  function cubrir(x, img, a, b, w, h) {
    const k = Math.max(w / img.width, h / img.height), sw = w / k, sh = h / k;
    x.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, a, b, w, h);
  }
  function portada(x, l, img, a, b, w) {
    const h = w * 1.5;
    x.fillStyle = "#3a133666"; x.fillRect(a + 24, b + 30, w, h);
    if (img) return cubrir(x, img, a, b, w, h);
    const [f, c] = U.TAPAS[U.tono(l.titulo)];
    x.fillStyle = f; x.fillRect(a, b, w, h); x.fillStyle = "#0003"; x.fillRect(a, b, w * .05, h);
    escribir(x, l.titulo, { px: a + w * .14, py: b + h * .08, ancho: w * .76, alto: h * .6, max: w * .15, color: c });
    escribir(x, l.autor, { px: a + w * .14, py: b + h * .84, ancho: w * .76, alto: h * .12, max: w * .075, min: 16, fuente: S, color: c });
  }
  // Sombra corta entre capas y fibra: todo parece papel recortado.
  function sombra(x, n) { x.shadowColor = n ? "#2b0b2666" : "#0000"; x.shadowBlur = n * 1.6; x.shadowOffsetX = n * .4; x.shadowOffsetY = n * .7; }
  function recorte(x, puntos, color) {
    sombra(x, 9); x.fillStyle = color; x.beginPath(); puntos.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.fill(); sombra(x, 0);
  }
  // Círculo cortado con tijera: lados cortos y desparejos.
  const disco = (cx, cy, r, n = 22) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, q = r * (1 + (i * 37 % 11 - 5) / 220); return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; });
  let fibra;
  function papel(x, W, H) {
    if (!fibra) {
      fibra = document.createElement("canvas"); fibra.width = fibra.height = 256; const f = fibra.getContext("2d"), d = f.createImageData(256, 256);
      for (let i = 0; i < d.data.length; i += 4) { const v = Math.random(); d.data[i] = d.data[i + 1] = d.data[i + 2] = v > .5 ? 255 : 40; d.data[i + 3] = Math.abs(v - .5) * 52; }
      f.putImageData(d, 0, 0);
    }
    x.save(); x.scale(1.7, 1.7); x.fillStyle = x.createPattern(fibra, "repeat"); x.fillRect(0, 0, W, H); x.restore();
  }
  // El mismo paisaje de la web, recortado a la zona pedida.
  function paisaje(x, a, b, w, h) {
    x.save(); x.beginPath(); x.rect(a, b, w, h); x.clip();
    const g = x.createLinearGradient(0, b, 0, b + h); g.addColorStop(0, "#f48a7c"); g.addColorStop(.45, "#fbb795"); g.addColorStop(1, "#ffd3a3");
    x.fillStyle = g; x.fillRect(a, b, w, h);
    const k = Math.max(w / 1440, h / 760), tx = Math.max(a + w - 1440 * k, Math.min(a, a + w / 2 - 1010 * k));
    x.translate(tx, b + h - 760 * k); x.scale(k, k);
    sombra(x, 7); for (const c of U.paisaje()) { x.fillStyle = c.f; if (c.sol) { x.beginPath(); x.arc(...c.sol, 0, 7); x.fill(); } else x.fill(new Path2D(c.d)); }
    x.restore();
  }
  // Ciudad de libros: lomos con los títulos del catálogo, apoyados en "base".
  function ciudad(x, base, W, alto, evitar = -1) {
    for (let a = 0, i = 0; a < W; i++) {
      const l = i % 2 === 0 ? misLibros[i / 2] : null, w = l ? 104 : 62 + i * 29 % 50, h = alto * (l ? .74 + i * 37 % 27 / 100 : .4 + i * 23 % 34 / 100);
      let n = l ? U.tono(l.titulo) : (i * 3 + 1) % 5; if (n === evitar) n = evitar === 3 ? 2 : 3;
      const [f, c] = U.TAPAS[n], y = base - h;
      // Cada lomo va cortado un poco chueco.
      const q = (i * 53 % 13 - 6), e = (i * 31 % 7 - 3);
      sombra(x, 7); x.fillStyle = f; x.beginPath(); x.moveTo(a + e, y + q); x.lineTo(a + w + e, y - q * .6); x.lineTo(a + w, base + 20); x.lineTo(a, base + 20); x.fill(); sombra(x, 0);
      x.fillStyle = c; x.fillRect(a + e * .8, y + 26, w, 5); x.fillRect(a, base - 30, w, 5);
      if (l) {
        x.save(); x.translate(a + w * .57, base - 50); x.rotate(-Math.PI / 2); x.textBaseline = "middle";
        let t = 40, s = l.titulo; do { t -= 2; x.font = `${t}px ${T}`; } while (t > 20 && x.measureText(s).width > h - 100);
        while (s.length > 4 && x.measureText(s + "…").width > h - 90) s = s.slice(0, -1);
        x.fillText(s === l.titulo ? s : s.trim() + "…", 0, 0); x.restore();
      }
      a += w + 6;
    }
  }
  function puntos(x, n, a, b, color) {
    for (let i = 0; i < 5; i++) {
      const p = new Path2D("M3 3h14v8a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM17 5h2a3 3 0 0 1 0 6h-2");
      x.save(); x.translate(a + i * 66, b); x.scale(2.4, 2.4); x.strokeStyle = x.fillStyle = color; x.lineWidth = 1.8;
      if (i < n) x.fill(p); x.stroke(p); x.restore();
    }
  }

  // Dibujos de línea en un cuadro de 24 x 24.
  const ICONOS = {
    libro: "M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1zM12 6v14",
    libreria: "M4 11v9h16v-9M2 11l2.5-7h15L22 11zM9 20v-5h6v5",
    cafe: "M4 9h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zM17 10h2a2.5 2.5 0 0 1 0 5h-2M8 6V3M13 6V3",
    autor: "M4 20l1-5L16 4l4 4L9 19zM13.5 6.5l4 4",
    comunidad: "M3 5h18v11H11l-5 4v-4H3z"
  };
  function icono(x, cual, a, b, lado, color) {
    x.save(); x.translate(a, b); x.scale(lado / 24, lado / 24); x.strokeStyle = color; x.lineWidth = 1.5; x.lineCap = x.lineJoin = "round";
    x.stroke(new Path2D(ICONOS[cual])); x.restore();
  }
  // Varios párrafos con la misma letra. Los que empiezan con "1." llevan el número destacado.
  function parrafos(x, texto, { px, py, ancho, alto, max, min = 32, color }) {
    const ps = String(texto).split(/\n+/).map(p => p.trim()).filter(Boolean).map(p => { const n = p.match(/^(\d)[.)]\s+(.*)/); return n ? { n: n[1], t: n[2] } : { t: p }; });
    let t = max, filas;
    for (; ; t -= 2) {
      x.font = `500 ${t}px ${S}`;
      filas = ps.map(p => lineas(x, p.t, ancho - (p.n ? t * 1.5 : 0)));
      if (t <= min || filas.reduce((s, f) => s + f.length * t * 1.24 + t * .55, 0) <= alto) break;
    }
    x.fillStyle = color; x.textBaseline = "top"; let y = py;
    ps.forEach((p, i) => {
      if (p.n) { x.font = `${t * 1.15}px ${TT}`; x.fillText(p.n, px, y - t * .08); }
      x.font = `500 ${t}px ${S}`;
      for (const l of filas[i]) { x.fillText(l, px + (p.n ? t * 1.5 : 0), y); y += t * 1.24; }
      y += t * .55;
    });
  }

  async function dibujar(cv, tipo, o, alto) {
    const W = cv.width = 1080, H = cv.height = alto, x = cv.getContext("2d"), m = 90, historia = alto > 1500;
    // En historias, Instagram tapa los extremos: el contenido va más adentro.
    const y0 = historia ? 260 : 90;
    let pie = H - (historia ? 300 : 130);
    await Promise.all(["60px Gloock", '500 40px "Instrument Sans"', '700 40px "Instrument Sans"'].map(f => document.fonts.load(f))).catch(() => {});
    const src = tipo === "lugar" ? o.foto : o.portada, img = await cargar(U.imagen(src) ? src : "");
    const fondo = c => { x.fillStyle = c; x.fillRect(0, 0, W, H); };
    let firma = K.noche, linea = K.rojo;

    if (tipo === "perfil") {
      const p = await cargar("img/perfil.png"); if (p) x.drawImage(p, 0, 0, W, H); else { paisaje(x, 0, 0, W, H); ciudad(x, H, W, 460); } return;
    }
    if (tipo === "destacada") {
      // Instagram recorta un círculo al centro: solo un dibujo grande.
      const [f, c] = U.TAPAS[o.color], l = 400;
      fondo(f); recorte(x, disco(W / 2, H / 2, 452), "#fff4e8"); recorte(x, disco(W / 2, H / 2, 412, 19), f); icono(x, o.icono, (W - l) / 2, H / 2 - l * .56, l, c);
      trazo(x, W / 2 - 190, H / 2 + 220, 380, 16, o.color === 2 || o.color === 4 ? K.rojo : o.color ? K.vivo : K.sol); papel(x, W, H); return;
    }
    if (tipo === "anuncio") {
      const [f, c] = U.TAPAS[o.color], lomos = historia ? 560 : 330;
      fondo(f); ciudad(x, H, W, lomos, o.color); pie = H - lomos - 130;
      firma = c; linea = o.color === 2 || o.color === 4 ? K.rojo : o.color ? K.vivo : K.sol;
      escribir(x, o.titulo, { px: m, py: y0, ancho: W - 2 * m, alto: o.texto ? H * .27 : pie - y0 - 80, max: 128, fuente: TT, color: c });
      const y = subrayar(x, m, linea) + 34;
      parrafos(x, o.texto, { px: m, py: y, ancho: W - 2 * m, alto: pie - y - 10, max: historia ? 64 : 56, color: c });
    } else if (tipo === "invitacion") {
      fondo(K.papel);
      escribir(x, o.titulo, { px: m, py: y0, ancho: W - 2 * m, alto: 250, max: 112, fuente: TT, color: K.noche });
      const y = subrayar(x, m, linea) + 40, h = (pie - 90 - y) / 2, w = W / 2;
      [["libro", "Un libro", 3], ["libreria", "Una librería", 1], ["cafe", "Un café", 2], ["autor", "Una nueva voz", 0]].forEach(([i, t, n], k) => {
        const [f, c] = U.TAPAS[n], a = k % 2 * w, b = y + (k >> 1) * h, l = Math.min(190, h * .46);
        const g = 9, z = [[0, 6, 4, 0], [5, 0, 0, 7], [4, 0, 6, 2], [0, 5, 3, 6]][k];
        recorte(x, [[a + g, b + g + z[0]], [a + w - g, b + g + z[1]], [a + w - g - z[2], b + h - g], [a + g + z[3], b + h - g - z[1]]], f);
        icono(x, i, a + (k % 2 ? 60 : m), b + h * .16, l, c);
        escribir(x, t, { px: a + (k % 2 ? 60 : m), py: b + h * .7, ancho: w - m - 50, alto: 64, max: 54, fuente: TT, color: c });
      });
      escribir(x, "Compártelo en el enlace del perfil", { px: m, py: pie - 62, ancho: W - 2 * m, alto: 60, max: 46, fuente: S, estilo: "700", color: K.noche });
    } else if (tipo === "pregunta") {
      const lomos = historia ? 620 : 430; pie = H - lomos - 130;
      fondo("#f48a7c"); paisaje(x, 0, H * .17, W, H * .83); ciudad(x, H, W, lomos);
      escribir(x, o.titulo, { px: m, py: y0 + 20, ancho: W - 2 * m, alto: H * .34, max: 116, fuente: TT, color: K.noche });
      const y = subrayar(x, m, K.rojo);
      escribir(x, "Responde en el enlace del perfil", { px: m, py: y + 14, ancho: W - 2 * m, alto: 60, max: 46, fuente: S, estilo: "700", color: K.noche });
    } else if (tipo === "aporte") {
      const t = U.APORTES[o.tipo], [f, c] = U.TAPAS[t.tapa], corte = H * .27, claro = t.tapa === 2 || t.tapa === 4;
      firma = c; linea = claro ? K.rojo : K.vivo;
      fondo(f); paisaje(x, 0, 0, W, corte);
      let y = escribir(x, t.uno, { px: m, py: corte + 54, ancho: W - 2 * m, alto: 60, max: 40, fuente: S, estilo: "700", color: c });
      escribir(x, o.titulo, { px: m, py: y + 12, ancho: W - 2 * m, alto: 210, max: 92, fuente: TT, color: c });
      y = subrayar(x, m, linea) + 10;
      if (t.sub(o)) y = escribir(x, t.sub(o), { px: m, py: y, ancho: W - 2 * m, alto: 60, max: 42, fuente: S, estilo: "700", color: c });
      if (o.puntaje) { puntos(x, o.puntaje, m, y + 16, c); y += 80; }
      escribir(x, o.texto, { px: m, py: y + 22, ancho: W - 2 * m, alto: Math.max(60, pie - 90 - y - 40), max: 52, min: 34, color: c });
      escribir(x, `${o.tipo === "opinion" ? "Opina" : "Recomienda"} ${o.nombre}`, { px: m, py: pie - 66, ancho: W - 2 * m, alto: 56, max: 42, fuente: S, estilo: "700", color: c });
    } else if (tipo === "resena") {
      const corte = H * .58; firma = K.papel; linea = K.vivo;
      fondo(K.noche); paisaje(x, 0, 0, W, corte);
      const w = Math.min(500, (H * .62 - y0) / 1.5);
      portada(x, o, img, m, y0, w);
      let y = Math.max(corte, y0 + w * 1.5) + 56;
      escribir(x, o.titulo, { px: m, py: y, ancho: W - 2 * m, alto: pie - y - 190, max: 84, fuente: TT, color: K.papel });
      y = subrayar(x, m, linea);
      y = escribir(x, o.autor, { px: m, py: y + 8, ancho: W - 2 * m, alto: 60, max: 44, fuente: S, color: K.papel });
      puntos(x, o.puntaje, m, y + 18, K.sol);
    } else if (tipo === "cita") {
      const lomos = historia ? 600 : 410, piso = H - lomos;
      fondo(K.sol); ciudad(x, H, W, lomos, 2); pie = piso - 130;
      x.fillStyle = K.rojo; x.font = `260px ${TT}`; x.textBaseline = "top"; x.fillText("«", m - 10, y0 - 80);
      escribir(x, o.cita || "Agrega una cita a este libro desde el panel.", { px: m, py: y0 + 190, ancho: W - 2 * m, alto: pie - 130 - y0 - 200, max: 88, fuente: TT, color: K.noche });
      const y = escribir(x, o.titulo, { px: m, py: pie - 110, ancho: W - 2 * m, alto: 58, max: 44, color: K.noche });
      escribir(x, o.autor, { px: m, py: y + 2, ancho: W - 2 * m, alto: 48, max: 36, fuente: S, color: K.noche });
    } else {
      const corte = H * .54;
      fondo(K.papel);
      if (img) cubrir(x, img, 0, 0, W, corte); else paisaje(x, 0, 0, W, corte);
      escribir(x, o.nombre, { px: m, py: corte + 50, ancho: W - 2 * m, alto: 200, max: 84, fuente: TT, color: K.noche });
      let y = subrayar(x, m, linea);
      y = escribir(x, [o.direccion, o.comuna].filter(Boolean).join(", "), { px: m, py: y + 10, ancho: W - 2 * m, alto: 55, max: 40, fuente: S, estilo: "700", color: K.rojo });
      escribir(x, o.descripcion, { px: m, py: y + 14, ancho: W - 2 * m, alto: Math.max(50, pie - y - 40), max: 42, min: 32, fuente: S, color: K.noche });
    }
    const marca = CONFIG.nombre.trim(), ult = marca.split(/\s+/).pop();
    const ico = await cargar("img/icono.png"), mx = ico ? m + 92 : m;
    if (ico) x.drawImage(ico, m - 4, pie + 18, 82, 82);
    x.fillStyle = firma; x.font = `40px ${TT}`; x.textBaseline = "top"; x.fillText(marca, mx, pie + 34);
    const total = x.measureText(marca).width, w = x.measureText(ult).width;
    trazo(x, mx + total - w, pie + 88, w, 4, linea); papel(x, W, H);
  }

  const etiqueta = s => "#" + String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9 ]/g, "").split(/\s+/).filter(Boolean).map(p => p[0].toUpperCase() + p.slice(1)).join("");
  function leyenda(tipo, o) {
    if (tipo === "perfil") return `${CONFIG.nombre}\n${CONFIG.frase}`;
    if (tipo === "destacada") return o.titulo;
    if (tipo === "anuncio") return `${o.titulo}\n\n${o.texto}\n\n#LeerEnSantiago #SantiagoDeChile #BookstagramChile`;
    if (tipo === "invitacion") return `${o.titulo}\n\nUn libro que te movió algo, una librería que hay que conocer, un café donde se lee bien o alguien que recién publica. Compártelo en el enlace del perfil, sin crear cuenta, y lo publicaremos con tu nombre o apodo.\n\n#LeerEnSantiago #SantiagoDeChile #BookstagramChile #LibreriasDeSantiago`;
    if (tipo === "pregunta") return `${o.titulo}\n\nCuéntanos en el enlace del perfil. Las mejores respuestas aparecerán en ${CONFIG.nombre}.\n\n#LeerEnSantiago #SantiagoDeChile #BookstagramChile`;
    if (tipo === "aporte") return `${o.titulo}\n${U.APORTES[o.tipo].sub(o)}\n\n«${o.texto}»\n\n${o.tipo === "opinion" ? "Opina" : "Recomienda"} ${o.nombre}, de nuestra comunidad.\nComparte la tuya en el enlace del perfil.\n\n#LeerEnSantiago #SantiagoDeChile #BookstagramChile ${etiqueta(o.tipo === "opinion" ? o.detalle : o.titulo)}`;
    if (tipo === "lugar") return `${o.nombre}\n${[o.direccion, o.comuna].filter(Boolean).join(", ")}\n\n${o.descripcion || ""}\n\n¿Qué libro llevarías?\n\n#LeerEnSantiago #SantiagoDeChile #CafesDeSantiago ${etiqueta(o.comuna)}`;
    return `${tipo === "cita" && o.cita ? `«${o.cita}»\n\n` : ""}${o.titulo}, de ${o.autor}\n${o.puntaje} de 5 tazas\n\n${o.resena || ""}${o.recomendado_para ? `\n\nIdeal para: ${o.recomendado_para}` : ""}\n\n¿Ya lo leíste?\n\n#LeerEnSantiago #BookstagramChile #LibrosRecomendados ${etiqueta(o.autor)}`;
  }

  async function vista(caja) {
    const [libros, lugares, todos] = await Promise.all([Datos.listar("libros"), Datos.listar("lugares"), Datos.listar("aportes").catch(() => [])]);
    const aportes = todos.filter(a => a.aprobado && U.APORTES[a.tipo]);
    misLibros = libros;
    caja.innerHTML = `<div class="dos"><div class="caja"><h2>Crear publicación</h2>
      <label>Plantilla<select id="ig-tipo"><option value="resena">Reseña de libro</option><option value="cita">Cita de libro</option><option value="lugar">Lugar para leer</option><option value="aporte">Aporte de la comunidad</option><option value="pregunta">Pregunta a la comunidad</option><option value="invitacion">Invitación a participar</option><option value="anuncio">Texto libre</option><option value="destacada">Portada de historia destacada</option><option value="perfil">Foto de perfil</option></select></label>
      <label>Contenido<select id="ig-item"></select></label>
      <label id="ig-propia" hidden>O escribe tu pregunta<input id="ig-pregunta" maxlength="120"></label>
      <div id="ig-libre" class="f-comentario" style="margin:0" hidden><label>Título<input id="ig-titulo" maxlength="80"></label>
      <label>Texto (una idea por línea; con «1.» se numeran)<textarea id="ig-cuerpo" maxlength="320"></textarea></label>
      <label>Color<select id="ig-color"><option value="0">Rojo</option><option value="1">Petróleo</option><option value="2">Amarillo sol</option><option value="3">Ciruela</option><option value="4">Papel</option></select></label></div>
      <label>Formato<select id="ig-alto"><option value="1350">Publicación (1080 × 1350)</option><option value="1920">Historia (1080 × 1920)</option></select></label>
      <label>Texto para acompañar<textarea id="ig-texto" style="min-height:230px"></textarea></label>
      <div class="acciones"><button class="boton" id="ig-bajar">Descargar imagen</button><button class="boton claro" id="ig-copiar">Copiar texto</button></div><p class="estado" id="estado" role="status"></p></div>
      <canvas id="ig-lienzo" width="1080" height="1350" role="img" aria-label="Vista previa de la publicación"></canvas></div>`;
    const q = s => caja.querySelector("#ig-" + s), cv = q("lienzo"), estado = caja.querySelector("#estado");
    const preguntas = ["¿En qué café de Santiago se lee mejor?", "¿Qué librería de barrio hay que conocer?", "¿Qué libro prestaste y nunca volvió?", "¿Qué autora chilena nueva hay que leer?", "¿Qué libro te cambió el año?"].map(titulo => ({ titulo }));
    const anuncios = [
      { titulo: "Hola, Santiago lector", texto: "Este es un punto de encuentro para quienes leen en la ciudad.\nLibros, librerías, cafés y autores por descubrir, recomendados por personas como tú.", color: 0 },
      { titulo: "Cómo participar", texto: "1. Entra al enlace del perfil.\n2. Elige un libro, librería, café o autor.\n3. Cuéntanos por qué lo recomiendas. Lo revisamos y lo publicamos.", color: 1 },
      { titulo: "Tu título aquí", texto: "Escribe aquí tu mensaje.", color: 3 }];
    const destacadas = [["Libros", "libro", 3], ["Librerías", "libreria", 1], ["Cafés", "cafe", 2], ["Autores", "autor", 0], ["Comunidad", "comunidad", 4]].map(([titulo, icono, color]) => ({ titulo, icono, color }));
    const lista = () => ({ anuncio: anuncios, destacada: destacadas, invitacion: [{ titulo: "¿Qué quieres recomendar?" }], lugar: lugares, aporte: aportes, pregunta: preguntas, perfil: [{ nombre: CONFIG.nombre }] })[q("tipo").value] || libros;
    let turno = 0;
    const pintar = async () => {
      const tipo = q("tipo").value, propia = tipo === "pregunta" && q("pregunta").value.trim();
      const o = tipo === "anuncio" ? { titulo: q("titulo").value.trim() || "Tu título", texto: q("cuerpo").value.trim(), color: +q("color").value } : propia ? { titulo: propia } : lista()[q("item").value], n = ++turno; if (!o) { estado.textContent = "Primero agrega contenido en el panel."; return; }
      estado.textContent = "";
      const tmp = document.createElement("canvas"); await dibujar(tmp, q("tipo").value, o, ({ perfil: 1080, destacada: 1920 })[q("tipo").value] || +q("alto").value);
      if (n !== turno) return;
      cv.width = tmp.width; cv.height = tmp.height; cv.getContext("2d").drawImage(tmp, 0, 0);
      q("texto").value = leyenda(q("tipo").value, o);
      if (![...document.fonts].some(l => /Gloock/.test(l.family) && l.status === "loaded")) estado.textContent = "No cargó la letra de la marca. Revisa tu conexión y recarga la página antes de descargar.";
    };
    const copiarLibre = () => {
      const o = q("tipo").value === "anuncio" && lista()[q("item").value]; if (!o) return;
      q("titulo").value = o.titulo; q("cuerpo").value = o.texto; q("color").value = o.color;
    };
    const llenar = () => { q("propia").hidden = q("tipo").value !== "pregunta"; q("libre").hidden = q("tipo").value !== "anuncio"; q("item").innerHTML = lista().map((o, i) => `<option value="${i}">${esc(o.titulo || o.nombre)}</option>`).join(""); copiarLibre(); return pintar(); };
    q("tipo").onchange = llenar; q("alto").onchange = q("color").onchange = q("pregunta").oninput = q("titulo").oninput = q("cuerpo").oninput = pintar;
    q("item").onchange = () => { q("pregunta").value = ""; copiarLibre(); pintar(); };
    q("bajar").onclick = () => cv.toBlob(b => {
      const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = `instagram-${q("tipo").value}-${Date.now()}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    });
    q("copiar").onclick = () => navigator.clipboard.writeText(q("texto").value).then(() => estado.textContent = "Texto copiado.", () => { q("texto").select(); estado.textContent = "Selecciona y copia el texto con Ctrl+C."; });
    await llenar();
  }
  return { vista };
})();
