// Libros de muestra: sirven para ver el diseño. Se borran desde el panel.
window.EJEMPLOS = {
  libros: [
    ["Nocturno de Chile", "Roberto Bolaño", 2025, "Novela", 5, true, "Quienes disfrutan los narradores poco confiables"],
    ["La amortajada", "María Luisa Bombal", 2025, "Novela", 5, true, "Una tarde de lluvia y lectura de una sentada"],
    ["Formas de volver a casa", "Alejandro Zambra", 2025, "Novela", 4, false, ""],
    ["Desolación", "Gabriela Mistral", 2025, "Poesía", 4, false, ""],
    ["Hijo de ladrón", "Manuel Rojas", 2024, "Novela", 5, true, "Quienes buscan un clásico chileno"],
    ["El obsceno pájaro de la noche", "José Donoso", 2024, "Novela", 4, false, ""],
    ["Martín Rivas", "Alberto Blest Gana", 2024, "Clásico", 3, false, ""],
    ["Residencia en la tierra", "Pablo Neruda", 2024, "Poesía", 4, false, ""]
  ].map((l, i) => ({
    id: "ejemplo-" + i, ejemplo: true, titulo: l[0], autor: l[1], anio: l[2], genero: l[3],
    puntaje: l[4], recomendado: l[5], recomendado_para: l[6], cita: "", portada: "",
    resena: "Este es un texto de muestra. Aquí irá tu comentario: qué te dejó el libro, a quién se lo prestarías y dónde lo leíste.",
    creado: new Date(2025, 0, 20 - i).toISOString()
  })),

  // Lugares reales. Confirma dirección y horario antes de visitarlos o recomendarlos.
  lugares: [
    ["Café Literario Bustamante", "Café literario", "Providencia", "Av. General Bustamante 50", "Biblioteca y café municipal dentro del parque, con wifi y terraza."],
    ["Café Literario Balmaceda", "Café literario", "Providencia", "Parque Balmaceda", "Reabrió en abril de 2026 con una sala infantil ampliada."],
    ["Doméstico", "Café", "Providencia", "Av. Italia 1439", "Café de Barrio Italia, señalado en guías locales como buen lugar para leer."],
    ["Singular Coffee Roasters", "Café", "Providencia", "Av. Italia 1471", "Café de especialidad en Barrio Italia."],
    ["Biblioteca de Santiago", "Biblioteca", "Santiago", "Av. Matucana 151", "Biblioteca pública junto al metro Quinta Normal."],
    ["BiblioGAM", "Biblioteca", "Santiago", "Av. Libertador Bernardo O'Higgins 227", "Biblioteca del Centro GAM, con wifi y salas de estudio."]
  ].map((l, i) => ({
    id: "lugar-" + i, nombre: l[0], tipo: l[1], comuna: l[2], direccion: l[3], descripcion: l[4],
    foto: "", enlace: "", visitado: false, creado: new Date(2025, 0, 20 - i).toISOString()
  })),
  // Aportes inventados, solo para el modo de prueba.
  aportes: [
    ["opinion", "Nocturno de Chile", "Roberto Bolaño", "Texto de muestra. Una noche entera de confesiones, sin un solo punto aparte. Lo leí de una sentada y al terminar volví a la primera página.", 5, "", []],
    ["cafe", "Café Literario Bustamante", "Providencia", "Texto de muestra. Llega temprano y elige una mesa junto a la ventana.", null, "Av. General Bustamante 50", ["Con enchufes", "Wifi", "Terraza"]],
    ["libreria", "Librería de ejemplo", "Ñuñoa", "Texto de muestra. Atienden personas que leen: dices qué te gustó la última vez y sales con tres libros que no conocías.", null, "", []],
    ["autor", "Autora de ejemplo", "Cuentos de muestra", "Texto de muestra. Escribe sobre barrios que casi nunca aparecen en los libros.", null, "", []],
    ["opinion", "Desolación", "Gabriela Mistral", "Texto de muestra. Para leer de a un poema por día.", 4, "", []]
  ].map((a, i) => ({
    id: "aporte-" + i, ejemplo: true, tipo: a[0], titulo: a[1], detalle: a[2], texto: a[3], puntaje: a[4], direccion: a[5], datos: a[6],
    enlace: "", nombre: "Lector de ejemplo", aprobado: i < 4, creado: new Date(2025, 0, 20 - i).toISOString()
  })),
  fotos: [],
  comentarios: []
};
