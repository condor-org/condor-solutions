// Condor Solutions: una frase por vez sobre un cielo que cambia.
// La palabra entre asteriscos va en itálica.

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
// alto/medio/bajo: degradé del cielo. lejos/cerca: cordillera. sx/sy: posición del sol (0 a 1).
const CIELOS = [
    { alto: '#dde4ef', medio: '#f3dbd3', bajo: '#f9e6c3', sol: '#f8cf95', lejos: '#cfdbd3', cerca: '#93b3a6', sx: 0.74, sy: 0.6 },  // alba
    { alto: '#d3e8e3', medio: '#e7efdb', bajo: '#f8ecc8', sol: '#f8d98c', lejos: '#c1d9c9', cerca: '#82b09a', sx: 0.7, sy: 0.44 },  // mañana
    { alto: '#cde1eb', medio: '#deead9', bajo: '#f7ddb0', sol: '#f6c879', lejos: '#b9d2cf', cerca: '#74a29a', sx: 0.64, sy: 0.34 }, // tarde
    { alto: '#dcd5eb', medio: '#f2d2cf', bajo: '#f7cfa0', sol: '#f3ad7f', lejos: '#cbc5d9', cerca: '#9391b3', sx: 0.3, sy: 0.58 },  // ocaso
];
// En las otras vistas el sol se corre a un costado para no cruzarse con el texto.
const CIELO_VISTA = {
    nosotros: { ...CIELOS[2], sx: 0.9, sy: 0.19 },
    contacto: { ...CIELOS[3], sx: 0.2, sy: 0.8 },
};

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
    cieloDestino = CIELOS[indice % CIELOS.length];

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
        cieloDestino = CIELO_VISTA[vista];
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
// En el celular no hay mouse: el dedo hace de lente y mueve la cordillera mientras toca la pantalla.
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
// La cordillera sigue al mouse o al dedo; si no hay ninguno, se mueve sola.
const siguiendo = () => raton.activo || performance.now() < raton.toqueHasta;

document.addEventListener('pointerleave', () => lente.classList.remove('visible'));
document.addEventListener('pointerenter', () => raton.activo && lente.classList.add('visible'));

// ---------- Lienzo: cielo, sol, cordillera y cóndor ----------
const lienzo = document.getElementById('aire');
const ctx = lienzo.getContext('2d');
const LINEAS = 22;
const COLORES = ['alto', 'medio', 'bajo', 'sol', 'lejos', 'cerca'];

const aRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const rgb = (c, a = 1) => `rgba(${c[0] | 0}, ${c[1] | 0}, ${c[2] | 0}, ${a})`;
const mezcla = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

let cieloDestino = CIELOS[0];
const cielo = { sx: CIELOS[0].sx, sy: CIELOS[0].sy, piso: 0.68, vuelo: 0.24 };
COLORES.forEach((k) => { cielo[k] = aRgb(CIELOS[0][k]); });

let ancho = 0;
let alto = 0;
let cresta = 0.5; // posición horizontal de la cresta, 0 a 1

function medir() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    ancho = innerWidth;
    alto = innerHeight;
    lienzo.width = ancho * dpr;
    lienzo.height = alto * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
addEventListener('resize', medir);
medir();

// ---------- Paisaje ----------
// "montana" es la versión actual. Con ?paisaje=mar en la dirección se ve la anterior, de líneas que fluyen.
const PAISAJE = new URLSearchParams(location.search).get('paisaje') || 'montana';

// Perfil con picos en punta y valles redondos. Las montañas no fluyen: solo se corren apenas con el mouse.
// Laderas casi rectas con la cumbre y el valle apenas redondeados.
const pico = (x) => {
    const p = 1 - 2 * Math.abs(x - Math.floor(x) - 0.5);
    return 0.6 * p + 0.4 * p * p * (3 - 2 * p);
};
const CAPAS = [
    { base: 0.71, altura: 0.2, frec: 1.15, semilla: 0.18, hondo: 0.0 },
    { base: 0.79, altura: 0.17, frec: 1.6, semilla: 2.63, hondo: 0.34 },
    { base: 0.87, altura: 0.14, frec: 2.1, semilla: 5.41, hondo: 0.67 },
    { base: 0.95, altura: 0.11, frec: 2.7, semilla: 1.77, hondo: 1.0 },
];

const crestas = CAPAS.map(() => 0.5);

function dibujarCordillera(t) {
    // Sin mouse ni dedo, el macizo va y viene solo, a un ritmo que no se repite.
    const destino = siguiendo() ? raton.x / ancho : 0.5 + 0.34 * Math.sin(t * 0.13) + 0.12 * Math.sin(t * 0.31 + 1);
    const baja = (cielo.piso - 0.68) * alto;
    const apertura = Math.max(ancho * 0.3, 220);
    // En pantallas angostas entran menos cumbres, para que no queden apretadas y en punta.
    const angosto = Math.max(0.42, Math.min(1, ancho / 1000));

    CAPAS.forEach((capa, n) => {
        if (ave.capa === n) dibujarCondor();
        // Cada cordón sigue al mouse a su propio ritmo: los de atrás llegan tarde.
        crestas[n] += (destino - crestas[n]) * (0.008 + capa.hondo * 0.022);
        const cx = crestas[n] * ancho;
        const corrimiento = (crestas[n] - 0.5) * (0.1 + capa.hondo * 0.22) + t * 0.0025 * (0.4 + capa.hondo);
        const perfil = (x) => {
            const u = (x / ancho + corrimiento) * capa.frec * angosto + capa.semilla;
            const forma = 0.6 * pico(u) + 0.28 * pico(u * 2.37 + 0.31 + t * 0.006) + 0.12 * pico(u * 4.9 + 0.72 - t * 0.009);
            // El macizo crece donde está el mouse.
            const d = (x - cx) / apertura;
            const empuje = 0.62 + 0.7 * Math.exp(-d * d);
            return capa.base * alto + baja - capa.altura * alto * forma * empuje;
        };
        const trazo = (bajada) => {
            ctx.beginPath();
            for (let x = -10; x <= ancho + 10; x += 3) {
                const y = perfil(x) + bajada;
                if (x === -10) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            }
        };

        // Relleno: color de la capa arriba, bruma clara hacia el valle.
        const color = mezcla(cielo.lejos, cielo.cerca, capa.hondo);
        const cima = (capa.base - capa.altura * 1.1) * alto + baja;
        const relleno = ctx.createLinearGradient(0, cima, 0, cima + alto * 0.3);
        relleno.addColorStop(0, rgb(color));
        relleno.addColorStop(1, rgb(mezcla(color, cielo.bajo, 0.62)));
        trazo(0);
        ctx.lineTo(ancho + 10, alto + 10);
        ctx.lineTo(-10, alto + 10);
        ctx.closePath();
        ctx.fillStyle = relleno;
        ctx.fill();

        // Solo la línea de la cumbre.
        ctx.lineWidth = 1;
        trazo(0);
        ctx.strokeStyle = `rgba(22, 19, 15, ${0.22 + capa.hondo * 0.14})`;
        ctx.stroke();
    });
    if (ave.capa >= CAPAS.length) dibujarCondor();
}

function dibujarLineas(t) {
    const destino = raton.activo ? raton.x / ancho : 0.5 + Math.sin(t * 0.12) * 0.18;
    cresta += (destino - cresta) * 0.02;
    const arriba = alto * cielo.piso;
    const paso = (alto * 0.4) / LINEAS;
    const amplitud = Math.min(alto * 0.15, 150);
    const apertura = Math.max(ancho * 0.24, 180);
    const cx = cresta * ancho;

    ctx.lineWidth = 1;
    for (let i = 0; i < LINEAS; i++) {
        const base = arriba + i * paso;
        const fondo = i / (LINEAS - 1);
        ctx.beginPath();
        for (let x = -10; x <= ancho + 10; x += 6) {
            const d = (x - cx) / apertura;
            const campana = Math.exp(-d * d);
            const onda =
                Math.sin(x * 0.007 + t * 0.35 + i * 0.55) * 0.5 +
                Math.sin(x * 0.017 - t * 0.22 + i * 1.7) * 0.3 +
                Math.sin(x * 0.039 + t * 0.5 + i * 3.1) * 0.2;
            const y = base - campana * amplitud * (0.5 + 0.5 * onda) - onda * 3;
            if (x === -10) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.lineTo(ancho + 10, alto + 10);
        ctx.lineTo(-10, alto + 10);
        ctx.closePath();
        ctx.fillStyle = rgb(mezcla(cielo.lejos, cielo.cerca, fondo));
        ctx.fill();
        ctx.strokeStyle = `rgba(22, 19, 15, ${0.1 + fondo * 0.2})`;
        ctx.stroke();
    }
}

// ---------- Cóndor ----------
// Es un modelo 3D chico: alas, cuerpo, cola, collar y cabeza con medidas reales de un cóndor,
// ubicado en el espacio y visto por una cámara con perspectiva. Nada se estira a mano: lo que se ve
// (de frente, de espaldas, ladeado, lejos como un punto) sale de dónde está y hacia dónde vuela.
//
// Ejes del mundo: X a la derecha, Y hacia el fondo, Z hacia arriba. La cámara está en el origen.
// Ejes del ave: x ala derecha, y pico, z lomo. La unidad es media envergadura.
const BLANCO_AVE = [250, 247, 240];
const TINTA = [22, 19, 15];
const MEDIA_ENVERGADURA = 1.5; // metros
const Y_CERCA = 14;
const Y_LEJOS = 170;
const ALTURA = 5.1;

const FORMA = {
    // Contorno del ala derecha vista desde arriba (x hacia la punta, y hacia adelante).
    ala: [
        [0.06, 0.12], [0.3, 0.15], [0.55, 0.14], [0.8, 0.1],
        [1.02, 0.1], [0.875, 0.03], [1.05, 0.0], [0.865, -0.04], [1.03, -0.1],
        [0.85, -0.115], [0.98, -0.2], [0.825, -0.18], [0.9, -0.285],
        [0.76, -0.225], [0.5, -0.225], [0.25, -0.205], [0.06, -0.15],
    ],
    // Plumas blancas de atrás del ala.
    parche: [[0.24, -0.05], [0.5, -0.055], [0.74, -0.06], [0.735, -0.205], [0.5, -0.2], [0.26, -0.18]],
    cola: [[-0.045, -0.16], [-0.12, -0.43], [-0.06, -0.47], [0, -0.48], [0.06, -0.47], [0.12, -0.43], [0.045, -0.16]],
};
const ANILLO = Array.from({ length: 16 }, (_, i) => [Math.cos((i / 16) * Math.PI * 2), Math.sin((i / 16) * Math.PI * 2)]);

let proximoAleteo = 9;
let inicioAleteo = -1;
const DURA_ALETEO = 4;
const ave = {
    P: [0, 60, ALTURA],   // posición en el mundo
    h: [0, -1],           // rumbo (hacia dónde apunta el pico), en el plano del suelo
    rolido: 0,            // ladeo: positivo baja el ala derecha
    cabeceo: 0.04,        // pico apenas arriba
    brazo: 0.1,           // cuánto sube el tramo interno del ala
    mano: 0.18,           // cuánto sube el tramo externo respecto del interno
    capa: 99, niebla: 0, internas: 0,
};

// Un punto del ala en ejes del ave. El ala se quiebra en la muñeca (x = 0.5).
function puntoAla(x, y, lado) {
    const a1 = ave.brazo;
    const a2 = ave.brazo + ave.mano;
    let px;
    let pz;
    if (x <= 0.5) {
        px = x * Math.cos(a1);
        pz = x * Math.sin(a1);
    } else {
        px = 0.5 * Math.cos(a1) + (x - 0.5) * Math.cos(a2);
        pz = 0.5 * Math.sin(a1) + (x - 0.5) * Math.sin(a2);
    }
    // Las plumas de la punta se curvan hacia arriba.
    if (x > 0.78) pz += (x - 0.78) * (x - 0.78) * 1.6;
    return [lado * px, y, pz + 0.02];
}

// De ejes del ave al mundo: escala, ladeo, cabeceo, rumbo y posición.
function alMundo([x, y, z]) {
    const cr = Math.cos(ave.rolido);
    const sr = Math.sin(ave.rolido);
    const x1 = x * cr + z * sr;
    const z1 = z * cr - x * sr;
    const cp = Math.cos(ave.cabeceo);
    const sp = Math.sin(ave.cabeceo);
    const y2 = y * cp - z1 * sp;
    const z2 = y * sp + z1 * cp;
    const [hx, hy] = ave.h;
    return [
        ave.P[0] + (x1 * hy + y2 * hx) * MEDIA_ENVERGADURA,
        ave.P[1] + (-x1 * hx + y2 * hy) * MEDIA_ENVERGADURA,
        ave.P[2] + z2 * MEDIA_ENVERGADURA,
    ];
}

const focal = () => Math.min(alto * 1.1, ancho * 1.5);
const horizonte = () => alto * (cielo.piso - 0.08);
const aPantalla = (w) => [ancho / 2 + (focal() * w[0]) / w[1], horizonte() - (focal() * w[2]) / w[1]];

// Calcula dónde está el cóndor, hacia dónde vuela y cómo lleva las alas.
// Vuela como un planeador: siempre avanza hacia donde apunta el pico, y para cambiar de rumbo
// dobla de a poco, entrando y saliendo del giro con suavidad. El ladeo es proporcional a cuánto
// está doblando, como en un giro real. Va eligiendo destinos al azar por todo el cuadro, a veces
// fuera de la pantalla, así que cada tanto desaparece y vuelve a entrar por otro lado.
const GIRO_MAX = 0.26;      // radianes por segundo: qué tan cerrado puede doblar
const LADEO_POR_GIRO = 2.5; // cuánto se inclina por cada radián por segundo de giro
const DEMO_GIRO = new URLSearchParams(location.search).has('giro'); // ?giro muestra un ocho: giro a un lado y al otro
const vuelo = { psi: Math.PI, omega: 0, meta: null, t: null, vistaMeta: '', demoLado: 1, demoAcum: 0, fuera: 0 };

const entre = (a, b) => a + Math.random() * (b - a);

// La zona de la frase: el centro de la pantalla, a media distancia.
function tapaLaFrase(X, Y) {
    return Math.abs((focal() * X) / Y / ancho) < 0.24 && Y > 22 && Y < 95;
}

// ¿El tramo recto desde donde está hasta el destino cruza la frase?
function cruzaLaFrase(X, Y) {
    for (let k = 0.15; k <= 1.001; k += 0.17) {
        if (tapaLaFrase(ave.P[0] + (X - ave.P[0]) * k, ave.P[1] + (Y - ave.P[1]) * k)) return true;
    }
    return false;
}

function nuevaMeta(t) {
    // Prueba varios destinos y se queda con el primero que no lo haga pasar por la frase.
    // Si ninguno sirve, usa el último: esquiva el centro casi siempre, no siempre.
    for (let intento = 0; intento < 7; intento++) {
        elegirMeta(t);
        if (vista !== 'inicio' || !cruzaLaFrase(vuelo.meta.X, vuelo.meta.Y)) return;
    }
}

function elegirMeta(t) {
    const f = focal();
    let fondo;
    let lateral;
    if (vista !== 'inicio') {
        // En Nosotros y Contacto se queda lejos y arriba.
        fondo = entre(40, 60);
        lateral = entre(-0.32, 0.32);
    } else if (Math.random() < 0.14) {
        // Cada tanto se va de cuadro por un costado.
        fondo = entre(24, 90);
        lateral = (Math.random() < 0.5 ? -1 : 1) * entre(0.75, 1.05);
    } else {
        // Reparte los destinos entre cerca y lejos, y por todo el ancho.
        fondo = 17 * Math.pow(150 / 17, Math.random());
        lateral = entre(-0.4, 0.4);
    }
    vuelo.meta = { X: (lateral * ancho * fondo) / f, Y: fondo, desde: t };
    vuelo.vistaMeta = vista;
}

function moverCondor(t) {
    // Aleteo: muy de vez en cuando, dos batidas lentas; la mano llega un poco después que el brazo.
    if (inicioAleteo < 0 && t > proximoAleteo) inicioAleteo = t;
    let batida = 0;
    let batidaMano = 0;
    let impulso = 0;
    if (inicioAleteo >= 0) {
        const u = (t - inicioAleteo) / DURA_ALETEO;
        if (u >= 1) {
            inicioAleteo = -1;
            proximoAleteo = t + 14 + Math.random() * 10;
        } else {
            impulso = Math.sin(Math.PI * u);
            batida = impulso * Math.cos(u * Math.PI * 4);
            batidaMano = impulso * Math.cos((u - 0.05) * Math.PI * 4);
        }
    }
    const respira = 0.015 * Math.sin(t * 0.37);
    ave.brazo = 0.05 + respira + batida * 0.5;
    ave.mano = 0.08 + respira + batidaMano * 0.42;

    ave.internas += ((vista === 'inicio' ? 0 : 1) - ave.internas) * 0.018;
    const m = ave.internas;
    const f = focal();

    if (vuelo.t === null) {
        // Arranca a media distancia, viniendo hacia nosotros.
        ave.P = DEMO_GIRO ? [0, 30, ALTURA] : [(-0.34 * ancho * 70) / f, 70, ALTURA];
        vuelo.psi = DEMO_GIRO ? 0 : Math.PI;
        nuevaMeta(t);
    }
    const dt = vuelo.t === null ? 0 : Math.min(t - vuelo.t, 0.1);
    vuelo.t = t;

    let [X, Y] = ave.P;
    let giroPedido;
    let rapidez;
    if (DEMO_GIRO) {
        // Un ocho: una vuelta entera hacia su derecha, después una hacia su izquierda.
        vuelo.demoAcum += Math.abs(vuelo.omega) * dt;
        if (vuelo.demoAcum >= Math.PI * 2) {
            vuelo.demoAcum = 0;
            vuelo.demoLado *= -1;
        }
        giroPedido = vuelo.demoLado * 0.3;
        rapidez = 1.6;
    } else {
        const lejosDeMeta = Math.hypot(vuelo.meta.X - X, vuelo.meta.Y - Y);
        if (lejosDeMeta < 5 + 0.1 * Y || t - vuelo.meta.desde > 45 || vuelo.vistaMeta !== vista) nuevaMeta(t);
        // Si lleva un rato fuera de cuadro, vuelve: nunca se ausenta más de unos segundos.
        vuelo.fuera = Math.abs((f * X) / Y) > ancho * 0.56 ? vuelo.fuera + dt : 0;
        if (vuelo.fuera > 6) {
            const fondo = entre(45, 110);
            vuelo.meta = { X: (entre(-0.3, 0.3) * ancho * fondo) / f, Y: fondo, desde: t };
            vuelo.fuera = 0;
        }
        // Ángulo entre el rumbo actual y el destino; dobla hacia el lado más corto.
        let rumboMeta = Math.atan2(vuelo.meta.X - X, vuelo.meta.Y - Y);
        // Si quedó detrás de la frase, lo primero es salir hacia el costado más cercano.
        if (vista === 'inicio' && tapaLaFrase(X, Y)) {
            const costado = X >= 0 ? 1 : -1;
            rumboMeta = Math.atan2((costado * 0.36 * ancho * Y) / f - X, vuelo.meta.Y > Y ? 6 : -6);
        }
        let dif = rumboMeta - vuelo.psi;
        dif = Math.atan2(Math.sin(dif), Math.cos(dif));
        giroPedido = Math.max(-GIRO_MAX, Math.min(GIRO_MAX, dif * 0.45));
        // Si igual está por meterse detrás de la frase, busca otro destino (como mucho cada 4 segundos).
        const adelante = 9 + 0.15 * Y;
        if (vista === 'inicio' && t - vuelo.meta.desde > 4 && !tapaLaFrase(X, Y)
            && tapaLaFrase(X + Math.sin(vuelo.psi) * adelante, Y + Math.cos(vuelo.psi) * adelante)) nuevaMeta(t);
        // Más lento de cerca que de lejos, para que en pantalla se mueva siempre con la misma calma.
        rapidez = 1.1 + 0.036 * Y;
    }
    // Entra y sale del giro de a poco.
    vuelo.omega += (giroPedido - vuelo.omega) * Math.min(1, dt * 0.9);
    vuelo.psi += vuelo.omega * dt;
    X += Math.sin(vuelo.psi) * rapidez * dt;
    Y = Math.max(11, Y + Math.cos(vuelo.psi) * rapidez * dt);

    let Z = ALTURA + 1.1 * Math.sin(t * 0.05 + 1) - impulso * 0.12;
    if (m > 0.001) Z += (((horizonte() - alto * 0.13) * Y) / f - Z) * m;

    ave.P = [X, Y, Z];
    ave.h = [Math.sin(vuelo.psi), Math.cos(vuelo.psi)];
    ave.rolido = Math.max(-0.7, Math.min(0.7, vuelo.omega * (DEMO_GIRO ? 2 : LADEO_POR_GIRO)));
    ave.cabeceo = 0.04 + impulso * 0.04 + Math.abs(ave.rolido) * 0.06;

    ave.niebla = Math.max(0, Math.min(1, (Y - 30) / 110)) * 0.55 * (1 - m);
    // Lejos queda detrás de los cordones más cercanos.
    ave.capa = m > 0.4 ? 99 : Y > 115 ? 1 : Y > 80 ? 2 : Y > 52 ? 3 : 99;
}

function dibujarCondor() {
    // En el celular, Nosotros y Contacto son puro texto: ahí el cóndor se desvanece.
    const presencia = ancho < 700 ? 1 - ave.internas : 1;
    if (presencia < 0.02) return;
    ctx.save();
    ctx.globalAlpha = presencia;
    const tinta = rgb(mezcla(TINTA, cielo.medio, ave.niebla), 0.9);
    const blanco = rgb(mezcla(BLANCO_AVE, cielo.medio, ave.niebla * 0.7), 0.96);
    const gris = rgb(mezcla(mezcla(TINTA, BLANCO_AVE, 0.22), cielo.medio, ave.niebla), 0.9); // desde abajo apenas se insinúa
    const piezas = [];
    const poligono = (puntos, color, adelanto = 0) => {
        const mundo = puntos.map(alMundo);
        const fondo = mundo.reduce((suma, w) => suma + w[1], 0) / mundo.length - adelanto;
        piezas.push({ fondo, color, puntos: mundo.map(aPantalla) });
        return mundo;
    };
    const esfera = (centro, radio, color) => {
        const w = alMundo(centro);
        piezas.push({ fondo: w[1], color, centro: aPantalla(w), radio: (focal() * radio * MEDIA_ENVERGADURA) / w[1] });
    };

    [1, -1].forEach((lado) => {
        poligono(FORMA.ala.map(([x, y]) => puntoAla(x, y, lado)), tinta);
        // El blanco está en el lomo del ala. Desde abajo esas plumas se ven apenas grises.
        const p = FORMA.parche.map(([x, y]) => puntoAla(x, y, lado)).map(alMundo);
        const u = [p[2][0] - p[0][0], p[2][1] - p[0][1], p[2][2] - p[0][2]];
        const v = [p[3][0] - p[0][0], p[3][1] - p[0][1], p[3][2] - p[0][2]];
        const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const haciaCamara = -(n[0] * p[0][0] + n[1] * p[0][1] + n[2] * p[0][2]) * lado;
        // Se pinta como plumas separadas, no como un bloque: ocho tiras finas a lo largo del ala.
        for (let i = 0; i < 8; i++) {
            const x0 = 0.25 + i * 0.063;
            const pluma = [[x0, -0.075], [x0 + 0.048, -0.08], [x0 + 0.04, -0.205], [x0 + 0.012, -0.2]];
            poligono(pluma.map(([x, y]) => puntoAla(x, y, lado)), haciaCamara < 0 ? blanco : gris, 0.05);
        }
    });
    poligono(FORMA.cola.map(([x, y]) => [x, y, 0]), tinta);
    // El cuerpo es un huevo alargado: dos cortes a lo largo y varias rodajas, que juntos dan su
    // silueta desde cualquier lado. El cuello lo une con la cabeza.
    poligono(ANILLO.map(([c, s2]) => [0.085 * c, 0.26 * s2, 0]), tinta);
    poligono(ANILLO.map(([c, s2]) => [0, 0.26 * c, 0.075 * s2]), tinta);
    for (let y = -0.2; y <= 0.201; y += 0.08) {
        const r = Math.sqrt(1 - (y / 0.26) ** 2);
        poligono(ANILLO.map(([c, s2]) => [0.085 * r * c, y, 0.075 * r * s2]), tinta);
    }
    [0.22, 0.25, 0.3].forEach((y) => poligono(ANILLO.map(([c, s2]) => [0.046 * c, y, 0.005 + 0.044 * s2]), tinta));
    esfera([0, 0.27, 0.005], 0.06, blanco);
    esfera([0, 0.335, 0.008], 0.042, tinta);

    // Se pinta de atrás hacia adelante, así lo que está más cerca tapa a lo que está más lejos.
    piezas.sort((p1, p2) => p2.fondo - p1.fondo);
    piezas.forEach((pieza) => {
        ctx.fillStyle = pieza.color;
        ctx.beginPath();
        if (pieza.centro) {
            ctx.arc(pieza.centro[0], pieza.centro[1], pieza.radio, 0, Math.PI * 2);
        } else {
            pieza.puntos.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])));
            ctx.closePath();
        }
        ctx.fill();
    });
    ctx.restore();
}

function dibujar(ms) {
    const t = movimientoReducido ? 0 : ms / 1000;

    // El cielo se acerca de a poco al de la frase actual.
    const k = 0.005;
    COLORES.forEach((c) => { cielo[c] = mezcla(cielo[c], aRgb(cieloDestino[c]), k); });
    cielo.sx += (cieloDestino.sx - cielo.sx) * k;
    cielo.sy += (cieloDestino.sy - cielo.sy) * k;
    // En Nosotros y Contacto la cordillera baja para dejarle lugar al texto.
    cielo.piso += ((vista === 'inicio' ? 0.68 : ancho < 700 ? 0.95 : 0.84) - cielo.piso) * 0.012;

    const grad = ctx.createLinearGradient(0, 0, 0, alto * 0.9);
    grad.addColorStop(0, rgb(cielo.alto));
    grad.addColorStop(0.55, rgb(cielo.medio));
    grad.addColorStop(1, rgb(cielo.bajo));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, ancho, alto);

    // Sol con halo
    const solX = cielo.sx * ancho;
    const solY = cielo.sy * alto;
    const radio = Math.max(Math.min(ancho, alto) * 0.07, 38);
    const halo = ctx.createRadialGradient(solX, solY, radio * 0.9, solX, solY, radio * 4);
    halo.addColorStop(0, rgb(cielo.sol, 0.5));
    halo.addColorStop(1, rgb(cielo.sol, 0));
    ctx.fillStyle = halo;
    ctx.fillRect(solX - radio * 4, solY - radio * 4, radio * 8, radio * 8);
    ctx.beginPath();
    ctx.arc(solX, solY, radio, 0, Math.PI * 2);
    ctx.fillStyle = rgb(mezcla(cielo.sol, [255, 255, 255], 0.25));
    ctx.fill();

    moverCondor(t);
    if (PAISAJE === 'mar') dibujarCondor();

    if (PAISAJE === 'mar') dibujarLineas(t); else dibujarCordillera(t);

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
