/* =========================================================
   Cerebrito — la mascota
   Un cerebrito pastel con birrete, dibujado en SVG (diseño original).
   Uso:  Mascota.svg('saludo')              → solo el dibujo
         Mascota.dialogo('pensando', 'Hmm…') → dibujo + globo de diálogo
   Estados: saludo · feliz · pensando · confundido · celebrando · triste · durmiendo
   ========================================================= */
window.Mascota = (() => {
  'use strict';

  const C = {
    cuerpo: '#FFC2D3',
    brillo: '#FFE0E9',
    borde: '#E98AA6',
    pliegue: '#EE9DB4',
    tinta: '#3E3A56',
    rubor: '#FF8FB0',
    birrete: '#7A68C8',
    birreteOscuro: '#6555B3',
    borla: '#FFD66B'
  };

  let contador = 0;

  // Ojos según el estado
  function ojos(estado) {
    const t = C.tinta;
    switch (estado) {
      case 'feliz':
      case 'celebrando':
        return `<path d="M44 65 q6 -7 12 0" fill="none" stroke="${t}" stroke-width="3" stroke-linecap="round"/>
                <path d="M64 65 q6 -7 12 0" fill="none" stroke="${t}" stroke-width="3" stroke-linecap="round"/>`;
      case 'durmiendo':
        return `<path d="M44 64 q6 5 12 0" fill="none" stroke="${t}" stroke-width="3" stroke-linecap="round"/>
                <path d="M64 64 q6 5 12 0" fill="none" stroke="${t}" stroke-width="3" stroke-linecap="round"/>`;
      case 'pensando':
        // Miran hacia arriba, como pensando
        return `<ellipse cx="50" cy="64" rx="7" ry="8" fill="#fff"/><ellipse cx="70" cy="64" rx="7" ry="8" fill="#fff"/>
                <circle cx="52" cy="61" r="4.3" fill="${t}"/><circle cx="72" cy="61" r="4.3" fill="${t}"/>
                <circle cx="53.3" cy="59.6" r="1.2" fill="#fff"/><circle cx="73.3" cy="59.6" r="1.2" fill="#fff"/>`;
      case 'confundido':
        return `<ellipse cx="50" cy="65" rx="7" ry="8" fill="#fff"/><ellipse cx="70" cy="64" rx="7.5" ry="8.5" fill="#fff"/>
                <circle cx="50" cy="66" r="4" fill="${t}"/><circle cx="70" cy="65" r="4.5" fill="${t}"/>
                <circle cx="51.2" cy="64.6" r="1.1" fill="#fff"/><circle cx="71.3" cy="63.5" r="1.2" fill="#fff"/>
                <path d="M44 54 l11 2" stroke="${t}" stroke-width="2.6" stroke-linecap="round"/>
                <path d="M64 52 q6 -5 12 -1" fill="none" stroke="${t}" stroke-width="2.6" stroke-linecap="round"/>`;
      case 'triste':
        return `<ellipse cx="50" cy="65" rx="7" ry="8" fill="#fff"/><ellipse cx="70" cy="65" rx="7" ry="8" fill="#fff"/>
                <circle cx="50" cy="67" r="4.3" fill="${t}"/><circle cx="70" cy="67" r="4.3" fill="${t}"/>
                <circle cx="51.2" cy="65.6" r="1.2" fill="#fff"/><circle cx="71.2" cy="65.6" r="1.2" fill="#fff"/>
                <path d="M44 56 l10 -3" stroke="${t}" stroke-width="2.6" stroke-linecap="round"/>
                <path d="M76 56 l-10 -3" stroke="${t}" stroke-width="2.6" stroke-linecap="round"/>`;
      default: // saludo
        return `<ellipse cx="50" cy="64" rx="7" ry="8" fill="#fff"/><ellipse cx="70" cy="64" rx="7" ry="8" fill="#fff"/>
                <circle cx="51" cy="65" r="4.3" fill="${t}"/><circle cx="71" cy="65" r="4.3" fill="${t}"/>
                <circle cx="52.4" cy="63.4" r="1.2" fill="#fff"/><circle cx="72.4" cy="63.4" r="1.2" fill="#fff"/>`;
    }
  }

  function boca(estado) {
    const t = C.tinta;
    switch (estado) {
      case 'feliz':
      case 'celebrando':
        return `<path d="M53 74 q7 9 14 0 z" fill="${t}"/><path d="M56.5 77.5 q3.5 2.5 7 0" fill="#FF8FA8"/>`;
      case 'pensando':
        return `<ellipse cx="62" cy="77" rx="2.6" ry="2.2" fill="${t}"/>`;
      case 'confundido':
        return `<path d="M53 77 q3.5 -3 7 0 t7 0" fill="none" stroke="${t}" stroke-width="2.6" stroke-linecap="round"/>`;
      case 'triste':
        return `<path d="M54 79 q6 -5 12 0" fill="none" stroke="${t}" stroke-width="2.6" stroke-linecap="round"/>`;
      case 'durmiendo':
        return `<ellipse cx="60" cy="77" rx="2.4" ry="1.8" fill="${t}"/>`;
      default:
        return `<path d="M54 75 q6 6 12 0" fill="none" stroke="${t}" stroke-width="2.8" stroke-linecap="round"/>`;
    }
  }

  // Los brazos relajados van detrás del cuerpo; los que hacen un gesto, delante
  function brazos(estado, capa) {
    const b = C.borde;
    const brazo = (d, mano, clase = '') =>
      `<g class="${clase}"><path d="${d}" fill="none" stroke="${b}" stroke-width="6" stroke-linecap="round"/>` +
      `<circle cx="${mano[0]}" cy="${mano[1]}" r="4.8" fill="${b}"/></g>`;
    const izqAbajo = brazo('M29 76 q-10 3 -13 12', [16, 88]);
    const derAbajo = brazo('M91 76 q10 3 13 12', [104, 88]);
    const derArriba = brazo('M95 66 q13 -7 15 -25', [110, 40], 'masc-brazo-der');
    const izqArriba = brazo('M25 66 q-13 -7 -15 -25', [10, 40], 'masc-brazo-izq');
    const gestos = {
      saludo: { atras: izqAbajo, frente: derArriba },
      celebrando: { atras: '', frente: izqArriba + derArriba },
      confundido: { atras: izqAbajo, frente: brazo('M96 64 q12 -9 6 -24', [101, 40]) },   // se rasca la cabeza
      pensando: { atras: izqAbajo, frente: brazo('M93 78 q-1 12 -21 11', [70, 88]) }     // mano en la barbilla
    };
    const g = gestos[estado] || { atras: izqAbajo + derAbajo, frente: '' };
    return g[capa];
  }

  function extras(estado) {
    const t = C.tinta;
    switch (estado) {
      case 'pensando':
        return `<g class="masc-ideas" fill="#fff" stroke="${C.pliegue}" stroke-width="2">
                  <circle cx="96" cy="31" r="3"/><circle cx="104" cy="21" r="4.5"/><circle cx="112" cy="10" r="6"/></g>`;
      case 'confundido':
        return `<text class="masc-pregunta" x="98" y="34" font-family="Fredoka, Nunito, sans-serif" font-weight="700"
                  font-size="24" fill="${C.birrete}">?</text>`;
      case 'durmiendo':
        return `<g class="masc-zzz" font-family="Fredoka, Nunito, sans-serif" font-weight="700" fill="${C.birrete}">
                  <text x="94" y="38" font-size="12">z</text><text x="102" y="28" font-size="15">z</text><text x="111" y="16" font-size="18">z</text></g>`;
      case 'celebrando':
        return `<g class="masc-chispas">
                  <path d="M12 30 l2.5 5.5 l5.5 2.5 l-5.5 2.5 l-2.5 5.5 l-2.5 -5.5 l-5.5 -2.5 l5.5 -2.5 z" fill="${C.borla}"/>
                  <path d="M108 30 l2 4.5 l4.5 2 l-4.5 2 l-2 4.5 l-2 -4.5 l-4.5 -2 l4.5 -2 z" fill="#8FD3F4"/>
                  <circle cx="20" cy="14" r="3" fill="#B9A3F5"/><circle cx="102" cy="12" r="2.6" fill="#7FD8B8"/></g>`;
      case 'triste':
        return `<path d="M77 70 q2 4 0 6 q-2 -2 0 -6 z" fill="#8FC8F4"/>`;
      default:
        return '';
    }
  }

  /** Devuelve el SVG de la mascota. opciones: { tamaño (px), titulo } */
  function svg(estado = 'saludo', { tamano = 96, titulo = 'Cerebrito, la mascota' } = {}) {
    const id = `masc${++contador}`;
    return `
<svg xmlns="http://www.w3.org/2000/svg" class="mascota-svg mascota--${estado}" width="${tamano}" height="${tamano}" viewBox="0 0 120 120" role="img" aria-label="${titulo}">
  <defs>
    <radialGradient id="${id}g" cx="40%" cy="35%" r="70%">
      <stop offset="0%" stop-color="${C.brillo}"/><stop offset="100%" stop-color="${C.cuerpo}"/>
    </radialGradient>
  </defs>
  <g class="masc-cuerpo-grupo">
    <ellipse cx="60" cy="108" rx="30" ry="4.5" fill="#3E3A56" opacity=".08"/>
    <ellipse cx="50" cy="96" rx="8" ry="4.5" fill="${C.borde}"/><ellipse cx="70" cy="96" rx="8" ry="4.5" fill="${C.borde}"/>
    ${brazos(estado, 'atras')}
    <path d="M30 80 C17 78 13 63 22 55 C15 44 24 31 37 34 C39 23 51 19 59 26 C65 17 79 19 83 30 C95 27 104 40 97 50
             C107 58 103 75 91 78 C89 89 77 93 69 87 C63 95 47 95 43 87 C34 91 25 88 30 80 Z"
          fill="url(#${id}g)" stroke="${C.borde}" stroke-width="3" stroke-linejoin="round"/>
    <g fill="none" stroke="${C.pliegue}" stroke-width="2.4" stroke-linecap="round">
      <path d="M59 29 C55 36 63 41 58 49"/>
      <path d="M35 45 C41 43 45 47 43 52"/><path d="M27 65 C32 62 36 64 35 69"/><path d="M47 34 C51 37 49 41 53 43"/>
      <path d="M82 41 C78 44 81 49 77 52"/><path d="M95 61 C90 61 88 65 91 69"/><path d="M71 32 C75 34 73 38 77 40"/>
    </g>
    <ellipse cx="41" cy="73" rx="5.5" ry="3.2" fill="${C.rubor}" opacity=".5"/>
    <ellipse cx="79" cy="73" rx="5.5" ry="3.2" fill="${C.rubor}" opacity=".5"/>
    <g class="masc-ojos">${ojos(estado)}</g>
    ${boca(estado)}
    ${brazos(estado, 'frente')}
    <g class="masc-birrete">
      <path d="M48 27 v6 q12 6 24 0 v-6" fill="${C.birreteOscuro}"/>
      <path d="M36 24 L60 13 L84 24 L60 35 Z" fill="${C.birrete}" stroke="${C.birreteOscuro}" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M60 24 L80 28 L80 37" fill="none" stroke="${C.borla}" stroke-width="2" stroke-linecap="round"/>
      <circle cx="80" cy="39" r="3" fill="${C.borla}"/>
      <circle cx="60" cy="24" r="2" fill="${C.borla}"/>
    </g>
  </g>
  ${extras(estado)}
</svg>`;
  }

  /** Mascota con globo de diálogo. opciones: { tamano, clase } */
  function dialogo(estado, texto, { tamano = 84, clase = '' } = {}) {
    return `
      <div class="mascota-dialogo ${clase}">
        <div class="mascota mascota--${estado}" aria-hidden="true">${svg(estado, { tamano })}</div>
        <p class="burbuja" role="status">${texto}</p>
      </div>`;
  }

  /** Saludo según la hora del día. */
  function saludoDelDia() {
    const h = new Date().getHours();
    if (window.Idioma?.en) return h < 12 ? 'Good morning!' : h < 19 ? 'Good afternoon!' : 'Good evening!';
    return h < 12 ? '¡Buenos días!' : h < 19 ? '¡Buenas tardes!' : '¡Buenas noches!';
  }

  return { svg, dialogo, saludoDelDia };
})();
