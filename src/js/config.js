/* ==========================================================================
   FCLIKER — Configuración Principal (src/js/config.js)
   - 20 Edificios / Generadores (Imágenes 1 a 20)
   - 50 Mejoras / Upgrades (Imágenes 21 a 70)
   - 30 Logros / Hitos (20 épicos con Imágenes 71 a 90)
   - 10 Rangos y Eventos Especiales / Sobres B (Imágenes 91 a 100)
   - 45 Titulares Satíricos para el Teletipo
   - Fallback inteligente anti-error (.png -> .jpg -> .webp -> Badge #num)
   ========================================================================== */

window.FCLIKER_CONFIG = (function () {
  'use strict';

  /**
   * Devuelve la ruta principal de la imagen numerada (1 a 100).
   * @param {number} num
   * @param {string} ext
   */
  function getImgSrc(num, ext) {
    var extension = ext || 'png';
    return 'assets/img/gallery/' + num + '.' + extension;
  }

  /**
   * Determina la categoría visual del badge fallback según el rango 1..100.
   * @param {number} num
   */
  function getImageCategory(num) {
    if (num >= 1 && num <= 20) return { cls: 'cat-building', label: 'EDIF' };
    if (num >= 21 && num <= 70) return { cls: 'cat-upgrade', label: 'MEJ' };
    if (num >= 71 && num <= 90) return { cls: 'cat-achievement', label: 'LOG' };
    return { cls: 'cat-event', label: 'EVT' };
  }

  /**
   * Crea un elemento <img> resiliente: intenta .png -> .jpg -> .webp
   * y si todavía no existe en assets/img/gallery/, muestra un badge estilizado #num.
   * @param {number} num
   * @param {string} alt
   * @param {Object} opts
   */
  function createSmartImage(num, alt, opts) {
    var options = opts || {};
    var wrap = document.createDocumentFragment();
    var img = document.createElement('img');
    var extensions = ['png', 'jpg', 'webp'];
    var attempt = 0;

    img.src = getImgSrc(num, extensions[0]);
    img.alt = alt || 'Imagen oficial #' + num;
    img.loading = options.eager ? 'eager' : 'lazy';
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';
    if (options.className) img.className = options.className;

    var fallbackDiv = document.createElement('div');
    var cat = getImageCategory(num);
    fallbackDiv.className = 'img-fallback-badge ' + cat.cls;
    fallbackDiv.setAttribute('aria-label', alt || 'Archivo #' + num);
    fallbackDiv.innerHTML =
      '<span class="fb-num">#' + num + '</span>' +
      (options.compact ? '' : '<span class="fb-cat">' + cat.label + '</span>');

    img.addEventListener('error', function handleErr() {
      attempt += 1;
      if (attempt < extensions.length) {
        img.src = getImgSrc(num, extensions[attempt]);
      } else {
        img.removeEventListener('error', handleErr);
        if (options.customFallbackSrc && !img.dataset.triedCustom) {
          img.dataset.triedCustom = '1';
          img.src = options.customFallbackSrc;
          return;
        }
        if (img.parentNode) {
          img.parentNode.replaceChild(fallbackDiv, img);
        }
      }
    });

    wrap.appendChild(img);
    return wrap;
  }

  /* ========================================================================
     1. LOS 20 EDIFICIOS / GENERADORES (IMÁGENES 1 A 20)
     ======================================================================== */
  var BUILDINGS = [
    {
      id: 'b1',
      img: 1,
      name: 'Cuñado con Megáfono',
      baseCost: 15,
      baseCps: 0.2,
      quote: 'Sabe más de geopolítica que la ONU después del segundo café.'
    },
    {
      id: 'b2',
      img: 2,
      name: 'Granja de Bots en Redes',
      baseCost: 100,
      baseCps: 1.4,
      quote: 'Cuatro mil cuentas recién creadas coinciden en que eres un genio.'
    },
    {
      id: 'b3',
      img: 3,
      name: 'Tertuliano de Horario Estelar',
      baseCost: 1100,
      baseCps: 9,
      quote: 'Interrumpe a todos con una seguridad inversamente proporcional a sus datos.'
    },
    {
      id: 'b4',
      img: 4,
      name: 'Asociación Cultural Fantasma',
      baseCost: 12000,
      baseCps: 52,
      quote: 'Organiza talleres de papiroflexia presupuestados en cuatro millones.'
    },
    {
      id: 'b5',
      img: 5,
      name: 'Constructora de Rotondas Eternas',
      baseCost: 130000,
      baseCps: 290,
      quote: 'Si un cruce ya funciona, añádele tres rotondas y una estatua abstracta.'
    },
    {
      id: 'b6',
      img: 6,
      name: 'Asesor Puesto a Dedo',
      baseCost: 1.4e6,
      baseCps: 1650,
      quote: 'Su mayor cualidad es asentir con gravedad en las ruedas de prensa.'
    },
    {
      id: 'b7',
      img: 7,
      name: 'Digital Subvencionado 24/7',
      baseCost: 2e7,
      baseCps: 9800,
      quote: 'Titulares patrióticos y cinco banners institucionales por centímetro.'
    },
    {
      id: 'b8',
      img: 8,
      name: 'Paraíso Fiscal en el Caribe',
      baseCost: 3.3e8,
      baseCps: 59000,
      quote: 'Una palmera, una oficina de un metro cuadrado y cero preguntas.'
    },
    {
      id: 'b9',
      img: 9,
      name: 'Empresa de Encuestas "Cocina"',
      baseCost: 5.1e9,
      baseCps: 340000,
      quote: 'El margen de error es del ±2%, salvo cuando no nos gusta el resultado.'
    },
    {
      id: 'b10',
      img: 10,
      name: 'Ministerio de Asuntos Muy Importantes',
      baseCost: 7.5e10,
      baseCps: 2.1e6,
      quote: 'Seis secretarías para redactar informes sobre otros informes.'
    },
    {
      id: 'b11',
      img: 11,
      name: 'Lobby Eléctrico y del Gas',
      baseCost: 1e12,
      baseCps: 1.4e7,
      quote: 'Puerta giratoria con lubricación automática y sillón de terciopelo.'
    },
    {
      id: 'b12',
      img: 12,
      name: 'Red de Satélites de Propaganda',
      baseCost: 1.4e13,
      baseCps: 9.2e7,
      quote: 'Proyecta tu eslogan de campaña directamente sobre las nubes.'
    },
    {
      id: 'b13',
      img: 13,
      name: 'Clonador Biotecnológico de Votantes',
      baseCost: 1.7e14,
      baseCps: 6.4e8,
      quote: 'Empadrona clones recién salidos del tubo cinco minutos antes del cierre.'
    },
    {
      id: 'b14',
      img: 14,
      name: 'Banco Central Impresor (brrrrr)',
      baseCost: 2.1e15,
      baseCps: 4.5e9,
      quote: 'No es inflación, es "expansión creativa del optimismo monetario".'
    },
    {
      id: 'b15',
      img: 15,
      name: 'Agujero Negro Presupuestario',
      baseCost: 2.6e16,
      baseCps: 3.3e10,
      quote: 'Absorbe impuestos, tiempo y cualquier intento de auditoría externa.'
    },
    {
      id: 'b16',
      img: 16,
      name: 'Máquina del Tiempo Electoral',
      baseCost: 3.1e17,
      baseCps: 2.5e11,
      quote: 'Viaja al pasado para inaugurar el puente antes de que exista el río.'
    },
    {
      id: 'b17',
      img: 17,
      name: 'Simulación Matrix del Electorado',
      baseCost: 7.1e18,
      baseCps: 1.9e12,
      quote: '¿Pastilla azul o roja? Tranquilo, ambas votan la misma papeleta.'
    },
    {
      id: 'b18',
      img: 18,
      name: 'Esfera de Dyson de Sobres B',
      baseCost: 1.2e20,
      baseCps: 1.6e13,
      quote: 'Cosecha la energía total de una estrella para financiar la cena de gala.'
    },
    {
      id: 'b19',
      img: 19,
      name: 'Consejo Intergaláctico de Ministros',
      baseCost: 1.9e21,
      baseCps: 1.4e14,
      quote: 'Subcomisión de exoplanetas para discutir si Plutón paga IBI.'
    },
    {
      id: 'b20',
      img: 20,
      name: 'La Singularidad de Fcliker',
      baseCost: 5.4e22,
      baseCps: 1.3e15,
      quote: 'El universo entero colapsa en una urna dorada eterna.'
    }
  ];

  /* ========================================================================
     2. LAS 50 MEJORAS / UPGRADES (IMÁGENES 21 A 70)
     Tipos: 'click' (multiplica clic), 'building' (multiplica edificio x2),
            'global' (multiplica todo CPS), 'cpcPct' (+% del CPS al clic)
     ======================================================================== */
  var UPGRADES = [
    // 10 mejoras de clic y sinergia (21..30)
    { id: 'u21', img: 21, name: 'Dedo Engrasado', cost: 100, type: 'click', mult: 2, req: { type: 'clicks', val: 10 }, desc: 'Duplica el poder de cada clic.' },
    { id: 'u22', img: 22, name: 'Tinta Indeleble Electoral', cost: 500, type: 'click', mult: 2, req: { type: 'clicks', val: 50 }, desc: 'Tus clics valen el doble (otra vez).' },
    { id: 'u23', img: 23, name: 'Apreton de Manos de Alcalde', cost: 5000, type: 'cpcPct', pct: 0.02, req: { type: 'clicks', val: 150 }, desc: 'Cada clic suma +2% de tu $/seg actual.' },
    { id: 'u24', img: 24, name: 'Sello de Goma Supersónico', cost: 50000, type: 'click', mult: 3, req: { type: 'total', val: 25000 }, desc: 'Triplica el poder base de clic.' },
    { id: 'u25', img: 25, name: 'Discurso de 4 Horas sin Agua', cost: 5e5, type: 'cpcPct', pct: 0.03, req: { type: 'total', val: 2.5e5 }, desc: 'Cada clic suma +3% adicional de tu $/seg.' },
    { id: 'u26', img: 26, name: 'Aplauso Enlatado en Alta Definición', cost: 5e6, type: 'global', mult: 1.5, req: { type: 'total', val: 2e6 }, desc: '+50% a la producción total del imperio.' },
    { id: 'u27', img: 27, name: 'Micrófono Dorado de Atrezo', cost: 5e7, type: 'click', mult: 4, req: { type: 'total', val: 2e7 }, desc: 'Cuadruplica el poder de clic.' },
    { id: 'u28', img: 28, name: 'Pacto de No Agresión Nocturno', cost: 5e8, type: 'global', mult: 1.75, req: { type: 'total', val: 2e8 }, desc: '+75% a toda la producción.' },
    { id: 'u29', img: 29, name: 'Indulto Preventivo Express', cost: 5e9, type: 'cpcPct', pct: 0.05, req: { type: 'total', val: 2e9 }, desc: 'Cada clic suma +5% adicional de tu $/seg.' },
    { id: 'u30', img: 30, name: 'Decreto Ley de Madrugada', cost: 5e10, type: 'global', mult: 2, req: { type: 'total', val: 2e10 }, desc: 'Duplica toda la producción global.' },

    // 40 mejoras dedicadas a los 20 edificios (2 por edificio: imágenes 31..70)
    { id: 'u31', img: 31, name: 'Megáfono con Batería de Litio', cost: 150, type: 'building', target: 'b1', mult: 2, req: { type: 'building', id: 'b1', count: 1 }, desc: 'Cuñado con Megáfono produce x2.' },
    { id: 'u32', img: 32, name: 'Barba Postiza de Cuñado Experto', cost: 1500, type: 'building', target: 'b1', mult: 3, req: { type: 'building', id: 'b1', count: 15 }, desc: 'Cuñado con Megáfono produce x3.' },
    { id: 'u33', img: 33, name: 'Avatares con Foto de Perrito', cost: 1000, type: 'building', target: 'b2', mult: 2, req: { type: 'building', id: 'b2', count: 1 }, desc: 'Granja de Bots produce x2.' },
    { id: 'u34', img: 34, name: 'Hashtag Tendencia Automática', cost: 12000, type: 'building', target: 'b2', mult: 3, req: { type: 'building', id: 'b2', count: 15 }, desc: 'Granja de Bots produce x3.' },
    { id: 'u35', img: 35, name: 'Corbata de Seda Anti-Argumentos', cost: 11000, type: 'building', target: 'b3', mult: 2, req: { type: 'building', id: 'b3', count: 1 }, desc: 'Tertuliano produce x2.' },
    { id: 'u36', img: 36, name: 'Silla Giratoria de Debate', cost: 125000, type: 'building', target: 'b3', mult: 3, req: { type: 'building', id: 'b3', count: 15 }, desc: 'Tertuliano produce x3.' },
    { id: 'u37', img: 37, name: 'Facturas en Papel Termo-Borrado', cost: 120000, type: 'building', target: 'b4', mult: 2, req: { type: 'building', id: 'b4', count: 1 }, desc: 'Asociación Fantasma produce x2.' },
    { id: 'u38', img: 38, name: 'Premio a la Cultura Inventada', cost: 1.4e6, type: 'building', target: 'b4', mult: 3, req: { type: 'building', id: 'b4', count: 15 }, desc: 'Asociación Fantasma produce x3.' },
    { id: 'u39', img: 39, name: 'Hormigón de Sobrecoste Premium', cost: 1.3e6, type: 'building', target: 'b5', mult: 2, req: { type: 'building', id: 'b5', count: 1 }, desc: 'Constructora de Rotondas produce x2.' },
    { id: 'u40', img: 40, name: 'Fuente Ornamental con Luces LED', cost: 1.5e7, type: 'building', target: 'b5', mult: 3, req: { type: 'building', id: 'b5', count: 15 }, desc: 'Constructora de Rotondas produce x3.' },
    { id: 'u41', img: 41, name: 'Coche Oficial con Tintado Militar', cost: 1.4e7, type: 'building', target: 'b6', mult: 2, req: { type: 'building', id: 'b6', count: 1 }, desc: 'Asesor Puesto a Dedo produce x2.' },
    { id: 'u42', img: 42, name: 'Dietas por Asistir a su Propia Comida', cost: 1.6e8, type: 'building', target: 'b6', mult: 3, req: { type: 'building', id: 'b6', count: 15 }, desc: 'Asesor Puesto a Dedo produce x3.' },
    { id: 'u43', img: 43, name: 'Clickbait Institucional 24h', cost: 2e8, type: 'building', target: 'b7', mult: 2, req: { type: 'building', id: 'b7', count: 1 }, desc: 'Digital Subvencionado produce x2.' },
    { id: 'u44', img: 44, name: 'Portada con Tipografía Roja Gigante', cost: 2.4e9, type: 'building', target: 'b7', mult: 3, req: { type: 'building', id: 'b7', count: 15 }, desc: 'Digital Subvencionado produce x3.' },
    { id: 'u45', img: 45, name: 'Sociedad Pantalla Transparente', cost: 3.3e9, type: 'building', target: 'b8', mult: 2, req: { type: 'building', id: 'b8', count: 1 }, desc: 'Paraíso Fiscal produce x2.' },
    { id: 'u46', img: 46, name: 'Yate Registrado en Otra Galaxia', cost: 4e10, type: 'building', target: 'b8', mult: 3, req: { type: 'building', id: 'b8', count: 15 }, desc: 'Paraíso Fiscal produce x3.' },
    { id: 'u47', img: 47, name: 'Algoritmo de Pregunta Inductora', cost: 5.1e10, type: 'building', target: 'b9', mult: 2, req: { type: 'building', id: 'b9', count: 1 }, desc: 'Encuestas "Cocina" produce x2.' },
    { id: 'u48', img: 48, name: 'Encuesta con 102% de Participación', cost: 6e11, type: 'building', target: 'b9', mult: 3, req: { type: 'building', id: 'b9', count: 15 }, desc: 'Encuestas "Cocina" produce x3.' },
    { id: 'u49', img: 49, name: 'Sellos Burocráticos de Cinco Colores', cost: 7.5e11, type: 'building', target: 'b10', mult: 2, req: { type: 'building', id: 'b10', count: 1 }, desc: 'Ministerio Muy Importante produce x2.' },
    { id: 'u50', img: 50, name: 'Comisión para Estudiar Comisiones', cost: 9e12, type: 'building', target: 'b10', mult: 3, req: { type: 'building', id: 'b10', count: 15 }, desc: 'Ministerio Muy Importante produce x3.' },
    { id: 'u51', img: 51, name: 'Tarifa Valle a las 4 de la Mañana', cost: 1e13, type: 'building', target: 'b11', mult: 2, req: { type: 'building', id: 'b11', count: 1 }, desc: 'Lobby Eléctrico produce x2.' },
    { id: 'u52', img: 52, name: 'Consejero Vitalicio de Energía Solar', cost: 1.2e14, type: 'building', target: 'b11', mult: 3, req: { type: 'building', id: 'b11', count: 15 }, desc: 'Lobby Eléctrico produce x3.' },
    { id: 'u53', img: 53, name: 'Antena Parabólica Electoral', cost: 1.4e14, type: 'building', target: 'b12', mult: 2, req: { type: 'building', id: 'b12', count: 1 }, desc: 'Satélites de Propaganda produce x2.' },
    { id: 'u54', img: 54, name: 'Jingle Inolvidable en la Estratosfera', cost: 1.6e15, type: 'building', target: 'b12', mult: 3, req: { type: 'building', id: 'b12', count: 15 }, desc: 'Satélites de Propaganda produce x3.' },
    { id: 'u55', img: 55, name: 'Suero de Fidelidad Partidista', cost: 1.7e15, type: 'building', target: 'b13', mult: 2, req: { type: 'building', id: 'b13', count: 1 }, desc: 'Clonador de Votantes produce x2.' },
    { id: 'u56', img: 56, name: 'Votantes con DNI Cuántico', cost: 2e16, type: 'building', target: 'b13', mult: 3, req: { type: 'building', id: 'b13', count: 15 }, desc: 'Clonador de Votantes produce x3.' },
    { id: 'u57', img: 57, name: 'Tinta Verde con Refrigeración Líquida', cost: 2.1e16, type: 'building', target: 'b14', mult: 2, req: { type: 'building', id: 'b14', count: 1 }, desc: 'Banco Central Impresor produce x2.' },
    { id: 'u58', img: 58, name: 'Billetes de Un Trillón Plegables', cost: 2.6e17, type: 'building', target: 'b14', mult: 3, req: { type: 'building', id: 'b14', count: 15 }, desc: 'Banco Central Impresor produce x3.' },
    { id: 'u59', img: 59, name: 'Horizonte de Sucesos Contable', cost: 2.6e17, type: 'building', target: 'b15', mult: 2, req: { type: 'building', id: 'b15', count: 1 }, desc: 'Agujero Negro Presupuestario produce x2.' },
    { id: 'u60', img: 60, name: 'Radiación Hawking de Facturas', cost: 3.2e18, type: 'building', target: 'b15', mult: 3, req: { type: 'building', id: 'b15', count: 15 }, desc: 'Agujero Negro Presupuestario produce x3.' },
    { id: 'u61', img: 61, name: 'Condensador de Fluzo Electoral', cost: 3.1e18, type: 'building', target: 'b16', mult: 2, req: { type: 'building', id: 'b16', count: 1 }, desc: 'Máquina del Tiempo produce x2.' },
    { id: 'u62', img: 62, name: 'Paradoja del Candidato Eterno', cost: 3.8e19, type: 'building', target: 'b16', mult: 3, req: { type: 'building', id: 'b16', count: 15 }, desc: 'Máquina del Tiempo produce x3.' },
    { id: 'u63', img: 63, name: 'Parche v2.0 de Realidad Consensuada', cost: 7.1e19, type: 'building', target: 'b17', mult: 2, req: { type: 'building', id: 'b17', count: 1 }, desc: 'Simulación Matrix produce x2.' },
    { id: 'u64', img: 64, name: 'NPCs Programados para Mitines', cost: 8.5e20, type: 'building', target: 'b17', mult: 3, req: { type: 'building', id: 'b17', count: 15 }, desc: 'Simulación Matrix produce x3.' },
    { id: 'u65', img: 65, name: 'Paneles Solares de Papel de Plata', cost: 1.2e21, type: 'building', target: 'b18', mult: 2, req: { type: 'building', id: 'b18', count: 1 }, desc: 'Esfera de Dyson de Sobres B produce x2.' },
    { id: 'u66', img: 66, name: 'Recaudación Solar en Órbita Baja', cost: 1.4e22, type: 'building', target: 'b18', mult: 3, req: { type: 'building', id: 'b18', count: 15 }, desc: 'Esfera de Dyson de Sobres B produce x3.' },
    { id: 'u67', img: 67, name: 'Dietas de Viaje Intergalácticas', cost: 1.9e22, type: 'building', target: 'b19', mult: 2, req: { type: 'building', id: 'b19', count: 1 }, desc: 'Consejo Intergaláctico produce x2.' },
    { id: 'u68', img: 68, name: 'Embajada en la Nebulosa del Cangrejo', cost: 2.3e23, type: 'building', target: 'b19', mult: 3, req: { type: 'building', id: 'b19', count: 15 }, desc: 'Consejo Intergaláctico produce x3.' },
    { id: 'u69', img: 69, name: 'El Gran Reinicio Dorado', cost: 5.4e23, type: 'building', target: 'b20', mult: 2, req: { type: 'building', id: 'b20', count: 1 }, desc: 'La Singularidad de Fcliker produce x2.' },
    { id: 'u70', img: 70, name: 'Omnisciencia de Urna Suprema', cost: 6.5e24, type: 'building', target: 'b20', mult: 5, req: { type: 'building', id: 'b20', count: 10 }, desc: 'La Singularidad de Fcliker produce x5.' }
  ];

  /* ========================================================================
     3. LOS 30 LOGROS / HITOS (20 ÉPICOS CON IMÁGENES 71 A 90)
     ======================================================================== */
  var ACHIEVEMENTS = [
    // 20 logros épicos con imágenes 71..90
    { id: 'a1', img: 71, epic: true, name: 'Primera Firma Oficial', desc: 'Realiza tu primer clic en el emblema.', cond: { type: 'clicks', val: 1 } },
    { id: 'a2', img: 72, epic: true, name: 'Dedos de Campaña', desc: 'Alcanza 100 clics acumulados.', cond: { type: 'clicks', val: 100 } },
    { id: 'a3', img: 73, epic: true, name: 'Túnel Carpiano Ministerial', desc: 'Alcanza 500 clics acumulados.', cond: { type: 'clicks', val: 500 } },
    { id: 'a4', img: 74, epic: true, name: 'Primeros Ahorros', desc: 'Acumula $1,000 históricos.', cond: { type: 'total', val: 1e3 } },
    { id: 'a5', img: 75, epic: true, name: 'Presupuesto de Pueblo', desc: 'Acumula $100,000 históricos.', cond: { type: 'total', val: 1e5 } },
    { id: 'a6', img: 76, epic: true, name: 'Millonario Oficial', desc: 'Acumula $1M históricos.', cond: { type: 'total', val: 1e6 } },
    { id: 'a7', img: 77, epic: true, name: 'Multimillonario de Palco', desc: 'Acumula $1B (mil millones) históricos.', cond: { type: 'total', val: 1e9 } },
    { id: 'a8', img: 78, epic: true, name: 'Barón del Trillón', desc: 'Acumula $1T históricos.', cond: { type: 'total', val: 1e12 } },
    { id: 'a9', img: 79, epic: true, name: 'Imperio Cuatrillón', desc: 'Acumula $1Qa históricos.', cond: { type: 'total', val: 1e15 } },
    { id: 'a10', img: 80, epic: true, name: 'Señor de las Rotondas', desc: 'Posee 10 Constructoras de Rotondas.', cond: { type: 'building', id: 'b5', count: 10 } },
    { id: 'a11', img: 81, epic: true, name: 'El Arte de la Cocina', desc: 'Posee 10 Empresas de Encuestas.', cond: { type: 'building', id: 'b9', count: 10 } },
    { id: 'a12', img: 82, epic: true, name: 'Brrrrr Sinfónico', desc: 'Posee 5 Bancos Centrales Impresores.', cond: { type: 'building', id: 'b14', count: 5 } },
    { id: 'a13', img: 83, epic: true, name: 'Cazador de Sobres B', desc: 'Atrapa tu primer Sobre B Dorado.', cond: { type: 'envelopes', val: 1 } },
    { id: 'a14', img: 84, epic: true, name: 'Tesorero Sin Escándalos', desc: 'Atrapa 5 Sobres B Dorados.', cond: { type: 'envelopes', val: 5 } },
    { id: 'a15', img: 85, epic: true, name: 'Magnate de la Impresión', desc: 'Alcanza $1M por segundo.', cond: { type: 'cps', val: 1e6 } },
    { id: 'a16', img: 86, epic: true, name: 'Producción Interestelar', desc: 'Alcanza $1T por segundo.', cond: { type: 'cps', val: 1e12 } },
    { id: 'a17', img: 87, epic: true, name: 'Adictos al Decreto', desc: 'Compra 10 mejoras oficiales.', cond: { type: 'upgrades', val: 10 } },
    { id: 'a18', img: 88, epic: true, name: 'Reforma Total del Estado', desc: 'Compra 30 mejoras oficiales.', cond: { type: 'upgrades', val: 30 } },
    { id: 'a19', img: 89, epic: true, name: 'Cambio de Chaqueta', desc: 'Realiza tu primera Amnistía General (Prestigio).', cond: { type: 'resets', val: 1 } },
    { id: 'a20', img: 90, epic: true, name: 'Deidad de Fcliker', desc: 'Alcanza la Singularidad de Fcliker.', cond: { type: 'building', id: 'b20', count: 1 } },

    // 10 logros adicionales (reutilizan imágenes temáticas 91..100 para cobertura total)
    { id: 'a21', img: 91, epic: false, name: 'Inauguración Simbólica', desc: 'Compra tu primer edificio.', cond: { type: 'totalBuildings', val: 1 } },
    { id: 'a22', img: 92, epic: false, name: 'Plantilla Inflada', desc: 'Posee 25 edificios en total.', cond: { type: 'totalBuildings', val: 25 } },
    { id: 'a23', img: 93, epic: false, name: 'Ejército Burocrático', desc: 'Posee 100 edificios en total.', cond: { type: 'totalBuildings', val: 100 } },
    { id: 'a24', img: 94, epic: false, name: 'Superestado Galáctico', desc: 'Posee 250 edificios en total.', cond: { type: 'totalBuildings', val: 250 } },
    { id: 'a25', img: 95, epic: false, name: 'Primera Tertulia', desc: 'Alcanza $100 por segundo.', cond: { type: 'cps', val: 100 } },
    { id: 'a26', img: 96, epic: false, name: 'Flujo de Caja Dorado', desc: 'Alcanza $10,000 por segundo.', cond: { type: 'cps', val: 1e4 } },
    { id: 'a27', img: 97, epic: false, name: 'Primeras Cinco Leyes', desc: 'Compra 5 mejoras oficiales.', cond: { type: 'upgrades', val: 5 } },
    { id: 'a28', img: 98, epic: false, name: 'Coleccionista de Maletines', desc: 'Atrapa 15 Sobres B Dorados.', cond: { type: 'envelopes', val: 15 } },
    { id: 'a29', img: 99, epic: false, name: 'Rango Supremo', desc: 'Acumula $1Sx (1e21) históricos.', cond: { type: 'total', val: 1e21 } },
    { id: 'a30', img: 100, epic: false, name: 'Más Allá del Infinito', desc: 'Acumula $1Dc (1e33) históricos.', cond: { type: 'total', val: 1e33 } }
  ];

  /* ========================================================================
     4. 10 RANGOS POLÍTICOS Y EVENTOS DE SOBRE B (IMÁGENES 91 A 100)
     ======================================================================== */
  var RANKS = [
    { level: 1, img: 91, name: 'Becario de Fotocopias', req: 0 },
    { level: 2, img: 92, name: 'Pegacarteles Profesional', req: 1000 },
    { level: 3, img: 93, name: 'Concejal de Rotondas', req: 50000 },
    { level: 4, img: 94, name: 'Diputado de Siesta', req: 2e6 },
    { level: 5, img: 95, name: 'Ministro de Comisiones', req: 1e8 },
    { level: 6, img: 96, name: 'Vicepresidente en la Sombra', req: 5e9 },
    { level: 7, img: 97, name: 'Gran Maestro del Sobre B', req: 5e11 },
    { level: 8, img: 98, name: 'Canciller de los Paraísos', req: 1e14 },
    { level: 9, img: 99, name: 'Emperador Intergaláctico', req: 1e18 },
    { level: 10, img: 100, name: 'Arquitecto de la Singularidad', req: 1e24 }
  ];

  var GOLDEN_EVENTS = [
    {
      id: 'frenzy',
      img: 92,
      name: 'Frenesí de Campaña',
      desc: 'Producción x7 durante 60 segundos.',
      type: 'cpsMult',
      mult: 7,
      duration: 60
    },
    {
      id: 'bailout',
      img: 95,
      name: 'Rescate Millonario',
      desc: 'Lluvia instantánea de capital.',
      type: 'instant',
      secondsOfCps: 900
    },
    {
      id: 'nuclear_clicks',
      img: 98,
      name: 'Clics Nucleares',
      desc: 'Poder de clic x777 durante 15 segundos.',
      type: 'clickMult',
      mult: 777,
      duration: 15
    }
  ];

  /* ========================================================================
     5. 45 TITULARES SATÍRICOS PARA EL TELETIPO SUPERIOR
     ======================================================================== */
  var NEWS_HEADLINES = [
    'Última hora: Inauguran una rotonda dentro de otra rotonda para mejorar la confusión vial.',
    'Expertos confirman que imprimir billetes no da inflación si miras hacia otro lado.',
    'Tu cuñado acaba de ser nombrado Director General de Física Cuántica.',
    'Una encuesta realizada en el ascensor del ministerio te otorga un 118% de intención de voto.',
    'Se aprueba por unanimidad crear una comisión para investigar qué hacen las otras comisiones.',
    'Nueva reforma: los lunes pasan a ser optativos si traes un café al jefe de gabinete.',
    'La oposición critica tu plan de rotondas proponiendo una rotonda mucho más cara.',
    'ÚLTIMA HORA: Descubren un presupuesto extra escondido detrás de una maceta en el Senado.',
    'El Banco Central confirma que la impresora ya tiene refrigeración líquida de gama alta.',
    'Miles de bots muestran su entusiasmo unánime: "¡Qué gran líder! Error 404: motivo no encontrado".',
    'Inauguran un aeropuerto sin aviones pero con una cafetería espectacular.',
    'Los tertulianos discuten durante 3 horas sobre un titular que ninguno ha leído.',
    'El Ministerio de Asuntos Muy Importantes publica un PDF de 400 páginas en blanco.',
    'Récord histórico: una promesa electoral ha sobrevivido 14 minutos sin matices.',
    'Técnicos aconsejan no mirar la deuda pública con el estómago vacío.',
    'Se anuncia un "paquete de medidas contundentes" envuelto en papel de regalo dorado.',
    'La constructora de rotondas ofrece un 3x2 en fuentes luminosas para barrios sin agua.',
    'Los asesores confirman que tu discurso fue brillante, aunque todos miraban el móvil.',
    'El comité de sabios recomienda hacer más clics para resolver la crisis energética.',
    'Una asociación cultural recibe 8 millones para estudiar el vuelo del mosquito electoral.',
    'Nuevo récord de sincronización: 200 cargos públicos dicen "estamos trabajando en ello" a la vez.',
    'El paraíso fiscal informa que el clima es cálido y el secreto bancario aún más.',
    'Un satélite de propaganda confunde el himno con el tono de llamada del ministro.',
    'Exclusiva: un billete de 500 se declara "patriota" y pide asilo en una cuenta suiza.',
    'Los analistas pronostican un 99% de probabilidad de que mañana haya otra tertulia.',
    'Se decreta que los sobrecostes inferiores al 300% se consideran "ajustes poéticos".',
    'Una máquina del tiempo electoral regresa de 2099: seguimos esperando el AVE.',
    'El clonador biotecnológico pide vacaciones porque ya tiene demasiado carisma.',
    'Los lobbies eléctricos celebran el verano subiendo el precio de la luz del sol.',
    'Un informe secreto revela que el botón de Fcliker tiene mayor PIB que tres países.',
    'El alcalde corta la cinta inaugural de unas escaleras que no llevan a ninguna parte.',
    'ÚLTIMA HORA: La oposición pide explicaciones y el gobierno responde con otro eslogan.',
    'Declaran patrimonio de la humanidad la servilleta donde se aprobó el mega-proyecto.',
    'Las encuestas "cocina" añaden una pizca de optimismo y tres kilos de sal.',
    'El portavoz asegura que no hay recortes, solo "crecimiento en dirección opuesta".',
    'Científicos confirman que hacer clic rápido en Fcliker estimula la sonrisa interior.',
    'Una esfera de Dyson de sobres B eclipsa brevemente la transparencia fiscal.',
    'El Consejo Intergaláctico de Ministros debate si cobrar peaje en los anillos de Saturno.',
    'Alerta amarilla: se ha visto un Sobre B flotando cerca de la esquina superior derecha.',
    'Se abre un nuevo departamento dedicado exclusivamente a diseñar logotipos en 3D.',
    'Tu asesor principal pide un aumento por pensar una frase que termina en "y punto".',
    'Un agujero negro presupuestario devuelve una factura de tres bocadillos de calamares.',
    'La simulación Matrix confirma que hoy también toca debate en horario de máxima audiencia.',
    'Noticia de alcance: inauguran una maqueta gigante de la maqueta del futuro estadio.',
    'La Singularidad de Fcliker saluda al electorado y promete duplicar la gravedad mañana.'
  ];

  /* ========================================================================
     6. FRASES DOPAMÍNICAS AL HACER CLIC
     ======================================================================== */
  var CLICK_JOKES = [
    '¡EXPROPIADO!',
    '¡SUBVENCIÓN!',
    '¡COMISIÓN!',
    '¡SOBRE B!',
    '¡ROTONDA!',
    '¡DECRETADO!',
    '¡RESCATE!',
    '¡INDULTADO!',
    '¡A DEDO!',
    '¡BRRRRR!'
  ];

  return {
    BUILDINGS: BUILDINGS,
    UPGRADES: UPGRADES,
    ACHIEVEMENTS: ACHIEVEMENTS,
    RANKS: RANKS,
    GOLDEN_EVENTS: GOLDEN_EVENTS,
    NEWS_HEADLINES: NEWS_HEADLINES,
    CLICK_JOKES: CLICK_JOKES,
    COST_GROWTH: 1.15,
    MILESTONES: [10, 25, 50, 100, 200, 500],
    PRESTIGE_BASE: 1e12,
    getImgSrc: getImgSrc,
    getImageCategory: getImageCategory,
    createSmartImage: createSmartImage
  };
})();
