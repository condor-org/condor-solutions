// Condor Solutions, landing 2: una frase por vez sobre una ilustración abstracta que reacciona al cursor.
// La palabra entre asteriscos es la que lleva el énfasis.

const TEXTOS = {
    es: {
        nosotros: 'Nosotros',
        contacto: 'Contacto',
        lema: 'Soluciones a medida',
        frases: [
            'Escuchamos *atentamente*.',
            'Nos gusta la *gente*.',
            'Nos *enfocamos*.',
            'Analizamos antes de *resolver*.',
            'Tenemos *opinión*.',
            'Tomamos *decisiones*.',
            'No somos un *algoritmo*.',
            '*Resolvemos*.',
        ],
        n_titular: 'Somos personas que *escuchan* un problema hasta entenderlo.',
        n_p1: 'Antes de proponer nada, preguntamos. Queremos saber cómo trabajás, qué te hace perder tiempo y qué probaste hasta ahora.',
        n_p2: 'Cuando todos le preguntan lo mismo a la misma máquina, todos reciben la misma respuesta. Nosotros buscamos la tuya.',
        n_p3: 'No hace falta que sepas de tecnología. Vos nos contás el problema; elegir y combinar las herramientas es trabajo nuestro.',
        s1: 'Escuchamos', s1d: 'Nos sentamos con vos y con la gente que vive el problema.',
        s2: 'Analizamos', s2d: 'Separamos lo que molesta de lo que de verdad lo causa.',
        s3: 'Decidimos', s3d: 'Te decimos qué haríamos y qué no, con nuestras razones.',
        s4: 'Resolvemos', s4d: 'Lo construimos, lo probamos con vos y lo dejamos andando.',
        c_titular: 'Contanos qué te está *pasando*.',
        c_mail: 'Por mail',
        c_wa: 'Por WhatsApp',
        c_nota: 'Te responde una persona',
    },
    en: {
        nosotros: 'About',
        contacto: 'Contact',
        lema: 'Solutions made to measure',
        frases: [
            'We listen *closely*.',
            'We love *people*.',
            'We *focus*.',
            'We think before we *solve*.',
            'We have *opinions*.',
            'We make *decisions*.',
            'We are not an *algorithm*.',
            'We *solve*.',
        ],
        n_titular: 'We are people who *listen* to a problem until we understand it.',
        n_p1: 'Before we propose anything, we ask. We want to know how you work, what wastes your time and what you have tried so far.',
        n_p2: 'When everyone asks the same machine the same question, everyone gets the same answer. We look for yours.',
        n_p3: 'You don’t need to know about technology. You tell us the problem; choosing and combining the tools is our job.',
        s1: 'We listen', s1d: 'We sit down with you and with the people who live the problem.',
        s2: 'We analyse', s2d: 'We separate what bothers you from what actually causes it.',
        s3: 'We decide', s3d: 'We tell you what we would do and what we wouldn’t, and why.',
        s4: 'We solve', s4d: 'We build it, test it with you and leave it running.',
        c_titular: 'Tell us what is *going on*.',
        c_mail: 'By email',
        c_wa: 'On WhatsApp',
        c_nota: 'A person will answer',
    },
};

// Cielos pastel. Cada frase avanza uno; Nosotros y Contacto tienen el suyo.

const PAUSA = 7800;   // tiempo que una frase queda en pantalla
const SALIDA = 1900;   // lo que tarda en irse

const frase = document.getElementById('frase');
const actual = document.getElementById('actual');
const total = document.getElementById('total');
const avance = document.getElementById('avance');
const movimientoReducido = matchMedia('(prefers-reduced-motion: reduce)').matches;

let idioma = 'es';
let vista = 'inicio';
let indice = 0;
let reloj = null;
let animAvance = null;

const dos = (n) => String(n).padStart(2, '0');

// Devuelve nodos: el texto con *palabra* convertido en <em>.
function conEnfasis(texto) {
    return texto.split(/(\*.+?\*)/).filter(Boolean).map((parte) => {
        if (parte.startsWith('*')) {
            const em = document.createElement('em');
            em.textContent = parte.slice(1, -1);
            return em;
        }
        return document.createTextNode(parte);
    });
}

function armarFrase(texto) {
    frase.textContent = '';
    texto.split(' ').forEach((palabra, i) => {
        const span = document.createElement('span');
        span.className = 'palabra';
        span.style.setProperty('--i', i);
        span.append(...conEnfasis(palabra));
        frase.append(span, ' ');
    });
}

function traducir() {
    document.documentElement.lang = idioma;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
        el.replaceChildren(...conEnfasis(TEXTOS[idioma][el.dataset.i18n]));
    });
    document.querySelectorAll('[data-idioma]').forEach((b) => {
        b.classList.toggle('activo', b.dataset.idioma === idioma);
    });
}

function mostrar() {
    const frases = TEXTOS[idioma].frases;
    armarFrase(frases[indice]);
    frase.classList.remove('sale', 'entra');
    void frase.offsetWidth; // reinicia la transición
    frase.classList.add('entra');
    tonoDestino = TONOS[indice % TONOS.length];

    actual.textContent = dos(indice + 1);
    total.textContent = dos(frases.length);

    if (animAvance) animAvance.cancel();
    animAvance = avance.animate(
        [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
        { duration: PAUSA, easing: 'linear', fill: 'forwards' }
    );

    clearTimeout(reloj);
    reloj = setTimeout(() => ir(1), PAUSA);
}

function ir(paso) {
    clearTimeout(reloj);
    if (vista !== 'inicio') return;
    const n = TEXTOS[idioma].frases.length;
    frase.classList.remove('entra');
    frase.classList.add('sale');
    reloj = setTimeout(() => {
        indice = (indice + paso + n) % n;
        mostrar();
    }, movimientoReducido ? 200 : SALIDA);
}

// ---------- Vistas (Inicio, Nosotros, Contacto) ----------
function irAVista() {
    const pedida = location.hash.slice(1);
    const nueva = pedida === 'nosotros' || pedida === 'contacto' ? pedida : 'inicio';
    if (nueva === vista) return;
    vista = nueva;
    document.body.dataset.vista = vista;
    document.querySelectorAll('.enlace').forEach((a) => {
        a.classList.toggle('activo', a.getAttribute('href') === '#' + vista);
    });
    clearTimeout(reloj);
    if (vista === 'inicio') {
        mostrar();
    } else {
        frase.classList.remove('entra');
        frase.classList.add('sale');
        if (animAvance) animAvance.cancel();
        tonoDestino = TONO_VISTA[vista];
    }
}
addEventListener('hashchange', irAVista);

document.querySelector('.marca').addEventListener('click', (e) => {
    e.preventDefault();
    if (vista !== 'inicio') history.pushState(null, '', location.pathname);
    irAVista();
});

document.querySelectorAll('[data-idioma]').forEach((b) => {
    b.addEventListener('click', () => {
        if (b.dataset.idioma === idioma) return;
        idioma = b.dataset.idioma;
        traducir();
        ir(0);
    });
});

// Avanzar a mano: clic en la home, flechas o deslizar.
document.getElementById('v-inicio').addEventListener('click', () => ir(1));
addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === ' ') ir(1);
    if (e.key === 'ArrowLeft') ir(-1);
});
let toqueX = null;
addEventListener('touchstart', (e) => { toqueX = e.touches[0].clientX; }, { passive: true });
addEventListener('touchend', (e) => {
    if (toqueX === null) return;
    const dx = e.changedTouches[0].clientX - toqueX;
    if (Math.abs(dx) > 40) ir(dx < 0 ? 1 : -1);
    toqueX = null;
}, { passive: true });

// ---------- Lente ----------
const lente = document.getElementById('lente');
const raton = { x: innerWidth / 2, y: innerHeight / 2, activo: false, toqueHasta: 0 };
const pos = { x: raton.x, y: raton.y };

addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    raton.x = e.clientX;
    raton.y = e.clientY;
    if (!raton.activo) {
        raton.activo = true;
        pos.x = raton.x;
        pos.y = raton.y;
        lente.classList.add('visible');
    }
    lente.classList.remove('toque');
    const el = e.target.closest('[data-lente]');
    lente.classList.toggle('grande', !!el && el.dataset.lente === 'grande');
    lente.classList.toggle('media', !!el && el.dataset.lente !== 'grande');
});
// En el celular no hay mouse: el dedo hace de lente y mueve la ilustración mientras toca la pantalla.
function tocar(e) {
    if (e.pointerType === 'mouse') return;
    raton.x = e.clientX;
    raton.y = e.clientY;
    raton.toqueHasta = performance.now() + 2200;
    if (e.type === 'pointerdown') {
        pos.x = raton.x;
        pos.y = raton.y;
    }
    lente.classList.add('visible', 'toque');
}
function soltar(e) {
    if (e.pointerType === 'mouse') return;
    lente.classList.remove('visible');
}
addEventListener('pointerdown', tocar);
addEventListener('pointermove', tocar);
addEventListener('pointerup', soltar);
addEventListener('pointercancel', soltar);
// La ilustración sigue al mouse o al dedo; si no hay ninguno, se mueve sola.
const siguiendo = () => raton.activo || performance.now() < raton.toqueHasta;

document.addEventListener('pointerleave', () => lente.classList.remove('visible'));
document.addEventListener('pointerenter', () => raton.activo && lente.classList.add('visible'));

// ---------- Lienzo: fondo e ilustración ----------
const lienzo = document.getElementById('aire');
const ctx = lienzo.getContext('2d');

const FONDO = [238, 240, 236];
const TINTA = [18, 21, 26];
// Un tono pastel por frase: tiñe el resplandor del fondo y, apenas, las líneas.
const TONOS = [
    [168, 204, 190], // salvia
    [174, 203, 228], // cielo
    [203, 192, 230], // lavanda
    [240, 202, 172], // durazno
];
const TONO_VISTA = { nosotros: TONOS[1], contacto: TONOS[3] };
let tonoDestino = TONOS[0];
const tono = [...TONOS[0]];
const tono2 = [...TONOS[1]];

const rgb = (c, a = 1) => `rgba(${c[0] | 0}, ${c[1] | 0}, ${c[2] | 0}, ${a})`;
const mezcla = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

let ancho = 0;
let alto = 0;
function medir() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    ancho = innerWidth;
    alto = innerHeight;
    lienzo.width = ancho * dpr;
    lienzo.height = alto * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sembrar();
}

// Ruido suave y repetible (no cambia entre recargas).
const PERM = new Uint8Array(512);
{
    let s = 7;
    const azar = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const p = Array.from({ length: 256 }, (_, i) => i);
    for (let i = 255; i > 0; i--) {
        const j = Math.floor(azar() * (i + 1));
        [p[i], p[j]] = [p[j], p[i]];
    }
    for (let i = 0; i < 512; i++) PERM[i] = p[i & 255];
}
function ruido(x, y) {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const fx = x - xi;
    const fy = y - yi;
    const u = fx * fx * (3 - 2 * fx);
    const v = fy * fy * (3 - 2 * fy);
    const a = PERM[PERM[xi & 255] + (yi & 255)];
    const b = PERM[PERM[(xi + 1) & 255] + (yi & 255)];
    const c = PERM[PERM[xi & 255] + ((yi + 1) & 255)];
    const d = PERM[PERM[(xi + 1) & 255] + ((yi + 1) & 255)];
    return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) / 255;
}
// Campo de 0 a 1 que se desplaza muy despacio con el tiempo.
const campo = (x, y, t) =>
    ruido(x + t * 0.03, y + 40) * 0.66 + ruido(x * 2.1 - t * 0.02 + 90, y * 2.1 + t * 0.025) * 0.34;

// Punto que sigue al cursor con mucha inercia. Sin cursor ni dedo, pasea solo.
const guia = { x: 0.5, y: 0.55 };

// ----- Relieve: curvas de nivel, como un mapa topográfico que respira -----
const NIVELES = 11;
function dibujarRelieve(t, fuerza) {
    const celda = ancho < 700 ? 11 : 13;
    const cols = Math.ceil(ancho / celda) + 1;
    const filas = Math.ceil(alto / celda) + 1;
    const escala = Math.max(ancho, alto) / 3.1;
    const gx = guia.x * ancho;
    const gy = guia.y * alto;
    const radio = Math.min(ancho, alto) * 0.26;
    const v = new Float32Array(cols * filas);
    for (let j = 0; j < filas; j++) {
        for (let i = 0; i < cols; i++) {
            const x = i * celda;
            const y = j * celda;
            const d2 = ((x - gx) ** 2 + (y - gy) ** 2) / (radio * radio);
            // El cursor levanta una loma: las curvas se cierran alrededor.
            v[j * cols + i] = campo(x / escala, y / escala, t) + 0.2 * Math.exp(-d2);
        }
    }
    const color = mezcla(TINTA, tono, 0.28);
    ctx.lineWidth = 1;
    for (let n = 0; n < NIVELES; n++) {
        const nivel = 0.2 + (n / (NIVELES - 1)) * 0.68;
        ctx.beginPath();
        for (let j = 0; j < filas - 1; j++) {
            for (let i = 0; i < cols - 1; i++) {
                const k = j * cols + i;
                const a = v[k], b = v[k + 1], c = v[k + cols + 1], d = v[k + cols];
                const caso = (a > nivel ? 1 : 0) | (b > nivel ? 2 : 0) | (c > nivel ? 4 : 0) | (d > nivel ? 8 : 0);
                if (caso === 0 || caso === 15) continue;
                const x = i * celda;
                const y = j * celda;
                // Dónde corta el nivel cada borde de la celda.
                const arriba = [x + celda * ((nivel - a) / (b - a)), y];
                const derecha = [x + celda, y + celda * ((nivel - b) / (c - b))];
                const abajo = [x + celda * ((nivel - d) / (c - d)), y + celda];
                const izquierda = [x, y + celda * ((nivel - a) / (d - a))];
                const tramo = (p, q) => { ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); };
                switch (caso) {
                    case 1: case 14: tramo(izquierda, arriba); break;
                    case 2: case 13: tramo(arriba, derecha); break;
                    case 3: case 12: tramo(izquierda, derecha); break;
                    case 4: case 11: tramo(derecha, abajo); break;
                    case 6: case 9: tramo(arriba, abajo); break;
                    case 7: case 8: tramo(izquierda, abajo); break;
                    case 5: tramo(izquierda, arriba); tramo(derecha, abajo); break;
                    case 10: tramo(arriba, derecha); tramo(izquierda, abajo); break;
                }
            }
        }
        // Una curva de cada cuatro va más marcada, como las curvas maestras de un mapa.
        ctx.strokeStyle = rgb(color, (n % 4 === 0 ? 0.34 : 0.15) * fuerza);
        ctx.stroke();
    }
}

// ----- Flujo: líneas de corriente que se desvían alrededor del cursor -----
let semillas = [];
function sembrar() {
    semillas = [];
    const paso = ancho < 700 ? 38 : 46;
    let s = 11;
    const azar = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let y = -paso; y < alto + paso; y += paso) {
        for (let x = -paso; x < ancho + paso; x += paso) {
            semillas.push({ x: x + azar() * paso, y: y + azar() * paso, fase: azar() * 400, largo: 22 + Math.floor(azar() * 16) });
        }
    }
}
function dibujarFlujo(t, fuerza) {
    const escala = Math.max(ancho, alto) / 2.6;
    const gx = guia.x * ancho;
    const gy = guia.y * alto;
    const r2 = (Math.min(ancho, alto) * 0.3) ** 2;
    const PASO = 8;
    const color = mezcla(TINTA, tono, 0.3);
    const trazos = [];
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const sm of semillas) {
        let x = sm.x;
        let y = sm.y;
        const puntos = [x, y];
        ctx.moveTo(x, y);
        for (let i = 0; i < sm.largo; i++) {
            const cerca = Math.exp(-((x - gx) ** 2 + (y - gy) ** 2) / r2);
            // El cursor tuerce la corriente: las líneas lo rodean.
            const ang = campo(x / escala, y / escala, t) * Math.PI * 2.6 + cerca * 1.7;
            x += Math.cos(ang) * PASO;
            y += Math.sin(ang) * PASO;
            puntos.push(x, y);
            ctx.lineTo(x, y);
        }
        trazos.push(puntos);
    }
    ctx.strokeStyle = rgb(color, 0.09 * fuerza);
    ctx.stroke();

    // Sobre cada línea viaja un tramo más oscuro: es lo que da la sensación de corriente.
    ctx.strokeStyle = rgb(color, 0.36 * fuerza);
    ctx.fillStyle = rgb(color, 0.5 * fuerza);
    trazos.forEach((puntos, n) => {
        const sm = semillas[n];
        const total = sm.largo * PASO;
        const cabeza = ((t * 11 + sm.fase) % (total + 90)) - 10;
        ctx.setLineDash([70, total + 200]);
        ctx.lineDashOffset = 70 - cabeza;
        ctx.beginPath();
        ctx.moveTo(puntos[0], puntos[1]);
        for (let i = 2; i < puntos.length; i += 2) ctx.lineTo(puntos[i], puntos[i + 1]);
        ctx.stroke();
    });
    ctx.setLineDash([]);
}

// ----- Malla: un terreno de puntos y líneas visto en perspectiva -----
function dibujarMalla(t, fuerza) {
    const FILAS = 34;
    const COLS = ancho < 700 ? 44 : 84;
    const horizonte = alto * (vista === 'inicio' ? 0.58 : 0.66);
    const f = alto * 0.5;
    const camX = (guia.x - 0.5) * 3;
    const bx = (guia.x - 0.5) * 12;
    const bz = 9.5 - guia.y * 7;
    const color = mezcla(TINTA, tono, 0.3);
    ctx.lineWidth = 1;
    for (let j = 0; j < FILAS; j++) {
        // Las filas avanzan hacia quien mira y vuelven a nacer en el fondo.
        const z = 1.7 + ((FILAS - j - ((t * 0.12) % 1)) / FILAS) * 10.5;
        const zMundo = z + t * 0.12 * (10.5 / FILAS);
        const cercania = 1 - (z - 1.7) / 10.5;
        const medio = z * (ancho / 2 / f) + 1.2;
        ctx.beginPath();
        const puntos = [];
        for (let i = 0; i <= COLS; i++) {
            const x = camX + (i / COLS - 0.5) * 2 * medio;
            const loma = 0.75 * Math.exp(-((x - bx) ** 2 + (z - bz) ** 2) / 3.2);
            const h = (campo(x * 0.3, zMundo * 0.3, 0) - 0.5) * 2.1 + loma;
            const sx = ancho / 2 + (f * (x - camX)) / z;
            const sy = horizonte + (f * (1.5 - h)) / z;
            if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
            puntos.push(sx, sy);
        }
        // Lejos se desvanece; lo más cercano también, para que no corte contra el borde.
        const a = Math.min(cercania * 3, 1) * Math.min((1 - cercania) * 5, 1) * (0.1 + cercania * 0.3) * fuerza;
        ctx.strokeStyle = rgb(color, a);
        ctx.stroke();
        ctx.fillStyle = rgb(color, Math.min(a * 2.2, 0.7));
        const lado = 1 + cercania * 1.4;
        for (let i = 0; i < puntos.length; i += 2) ctx.fillRect(puntos[i] - lado / 2, puntos[i + 1] - lado / 2, lado, lado);
    }
}

const ESCENAS = { relieve: dibujarRelieve, flujo: dibujarFlujo, malla: dibujarMalla };
const pedida = new URLSearchParams(location.search).get('escena');
let escena = ESCENAS[pedida] ? pedida : 'relieve';
let escenaSiguiente = escena;
let presencia = 0; // 0 a 1: la ilustración se apaga y se enciende al cambiar

function marcarEscena() {
    document.querySelectorAll('[data-escena]').forEach((b) => b.classList.toggle('activo', b.dataset.escena === escenaSiguiente));
}
document.querySelectorAll('[data-escena]').forEach((b) => {
    b.addEventListener('click', () => {
        escenaSiguiente = b.dataset.escena;
        marcarEscena();
    });
});
marcarEscena();

addEventListener('resize', medir);
medir();

let calma = 1; // cuánto se atenúa la ilustración en Nosotros y Contacto

function dibujar(ms) {
    const t = movimientoReducido ? 0 : ms / 1000;

    // El tono se acerca de a poco al de la frase actual.
    for (let i = 0; i < 3; i++) {
        tono[i] += (tonoDestino[i] - tono[i]) * 0.005;
        tono2[i] += (tono[i] - tono2[i]) * 0.002;
    }

    const dx = siguiendo() ? raton.x / ancho : 0.5 + 0.3 * Math.sin(t * 0.11) + 0.1 * Math.sin(t * 0.29 + 1);
    const dy = siguiendo() ? raton.y / alto : 0.55 + 0.2 * Math.sin(t * 0.17 + 2);
    guia.x += (dx - guia.x) * 0.035;
    guia.y += (dy - guia.y) * 0.035;

    ctx.fillStyle = rgb(FONDO);
    ctx.fillRect(0, 0, ancho, alto);

    // Dos resplandores de color: uno acompaña al cursor y el otro va por el lado opuesto.
    const lado = Math.max(ancho, alto);
    const luz = (x, y, c, a, r) => {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, rgb(c, a));
        g.addColorStop(1, rgb(c, 0));
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, ancho, alto);
    };
    luz(guia.x * ancho, guia.y * alto, tono, 0.62, lado * 0.6);
    luz((1 - guia.x) * ancho, (1.15 - guia.y) * alto, tono2, 0.5, lado * 0.55);

    // Cambio de ilustración: se apaga una y se enciende la otra.
    if (escenaSiguiente !== escena) {
        presencia -= 0.035;
        if (presencia <= 0) { presencia = 0; escena = escenaSiguiente; }
    } else {
        presencia += (1 - presencia) * 0.025;
    }
    calma += ((vista === 'inicio' ? 1 : 0.45) - calma) * 0.02;
    ESCENAS[escena](t, presencia * calma);

    // Claro detrás de la frase, para que las líneas no compitan con las letras.
    if (vista === 'inicio') {
        ctx.save();
        ctx.translate(ancho / 2, alto * 0.42);
        ctx.scale(Math.min(ancho * 0.5, 620), Math.min(alto * 0.26, 240));
        const claro = ctx.createRadialGradient(0, 0, 0.25, 0, 0, 1);
        claro.addColorStop(0, rgb(mezcla(FONDO, tono, 0.25), 0.82));
        claro.addColorStop(1, rgb(mezcla(FONDO, tono, 0.25), 0));
        ctx.fillStyle = claro;
        ctx.fillRect(-1, -1, 2, 2);
        ctx.restore();
    }

    pos.x += (raton.x - pos.x) * 0.16;
    pos.y += (raton.y - pos.y) * 0.16;
    lente.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;

    requestAnimationFrame(dibujar);
}
requestAnimationFrame(dibujar);

// Arranque
traducir();
(document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    if (location.hash === '#nosotros' || location.hash === '#contacto') irAVista();
    else setTimeout(mostrar, 500);
});
