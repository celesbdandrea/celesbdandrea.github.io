import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion, LayoutGroup, useScroll, useTransform, useMotionValue, animate } from 'framer-motion';
import { SplitTitle, Magnetic } from './motion.jsx';
import { Arrow } from './Sections.jsx';
import { CONTACT } from '../config.js';

/*
  Hero "historia": cada capítulo es una duda real del emprendedor.
  Arriba, la duda. En el centro, una pantalla de tienda que se anima y la
  resuelve. Abajo, en una línea, qué vas a lograr conmigo.

  Para editar textos: CHAPTERS. Las palabras entre *asteriscos* van en itálica.
  `ms` es cuánto dura cada capítulo antes de pasar al siguiente.
*/
const CHAPTERS = [
  {
    label: 'Primeros pasos',
    title: 'Vendés por redes y *querés* *tu* *tienda* *online*',
    fix: 'Te ayudo a armarla.',
    Scene: SceneRedes,
    ms: 10000,
  },
  {
    label: 'Por dónde arrancar',
    title: 'No sabés *por* *dónde* *arrancar*',
    fix: 'Vamos paso a paso.',
    Scene: SceneOrden,
    ms: 9000,
  },
  {
    label: 'Información',
    title: 'Tanta información que *no* *sabés* *qué* *te* *sirve*',
    fix: 'Te digo qué mirar ahora y qué puede esperar.',
    Scene: SceneFoco,
    ms: 9500,
  },
  {
    label: 'Ventas',
    title: 'Tenés seguidores *pero* *no* *ventas*',
    fix: 'Buscamos dónde se frena la venta.',
    Scene: SceneVentas,
    ms: 9500,
  },
  // Cierre: la historia termina acá (no vuelve a empezar) e invita al foro.
  // No tiene pestaña propia.
  {
    title: 'Entonces, *¿cuál* *es* *tu* *principal* *desafío?*',
    cta: 'Contalo en el foro',
    Scene: SceneForo,
    ms: 6500,
  },
];
const LAST = CHAPTERS.length - 1;

const ease = [0.22, 1, 0.36, 1];

// true mientras el usuario mantiene el dedo (o el click) apretado sobre la pantalla.
const Hold = createContext(false);

/**
 * Avanza por fases en los tiempos indicados (ms). Se frena mientras el usuario
 * mantiene apretada la pantalla. Con movimiento reducido, va directo al final.
 */
function usePhases(times, reduce) {
  const held = useContext(Hold);
  const [p, setP] = useState(reduce ? times.length : 0);
  const elapsed = useRef(0);
  useEffect(() => {
    if (reduce || held || p >= times.length) return;
    const start = performance.now();
    const t = setTimeout(() => setP((x) => x + 1), Math.max(0, times[p] - elapsed.current));
    return () => {
      elapsed.current += performance.now() - start;
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p, held, reduce]);
  return p;
}

/** Cursor falso que viaja hasta un elemento del escenario y hace clic */
function Cursor({ stageRef, targetRef, visible, clicking }) {
  const [pos, setPos] = useState({ x: '70%', y: '110%' });
  useLayoutEffect(() => {
    if (!visible || !stageRef.current || !targetRef.current) return;
    const s = stageRef.current.getBoundingClientRect();
    const t = targetRef.current.getBoundingClientRect();
    setPos({ x: t.left - s.left + t.width * 0.6, y: t.top - s.top + t.height * 0.6 });
  }, [visible, stageRef, targetRef]);
  return (
    <motion.div
      className="mock-cursor"
      aria-hidden
      initial={false}
      animate={{ left: pos.x, top: pos.y, opacity: visible ? 1 : 0, scale: clicking ? 0.82 : 1 }}
      transition={{ left: { duration: 0.9, ease }, top: { duration: 0.9, ease }, scale: { duration: 0.15 } }}
    >
      <svg viewBox="0 0 24 24" width="22" height="22">
        <path d="M5 3l14 8-6 1.6L10 19z" fill="var(--bordo)" stroke="var(--marfil)" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
      {clicking && <motion.span className="mock-cursor__ring" initial={{ scale: 0.3, opacity: 0.8 }} animate={{ scale: 1.8, opacity: 0 }} transition={{ duration: 0.5 }} />}
    </motion.div>
  );
}

function Check({ on }) {
  return (
    <span className={`mock-check ${on ? 'is-on' : ''}`} aria-hidden>
      <svg viewBox="0 0 16 16">
        <motion.path
          d="M3.5 8.5l3 3 6-7"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={false}
          animate={{ pathLength: on ? 1 : 0 }}
          transition={{ duration: 0.4, ease }}
        />
      </svg>
    </span>
  );
}

function Counter({ value }) {
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={value}
        className="mock-counter"
        initial={{ y: '-100%', opacity: 0 }}
        animate={{ y: '0%', opacity: 1 }}
        exit={{ y: '100%', opacity: 0 }}
        transition={{ duration: 0.35, ease }}
      >
        {value.toLocaleString('es-AR')}
      </motion.span>
    </AnimatePresence>
  );
}

/* ───────── Escena 1: de los mensajes directos a la tienda ───────── */
const DMS = [
  ['Juli', 'Hola! ¿precio? 🙏'],
  ['Mar', '¿Tenés en talle M?'],
  ['Lu', '¿Hacés envíos a Córdoba?'],
  ['Caro', '¿Cómo te pago?'],
];
const RESPUESTAS = ['Precio visible', 'Talles y stock', 'Envío calculado', 'Pago online'];

function SceneRedes({ reduce, stageRef }) {
  const p = usePhases([400, 1200, 2000, 2800, 4000, 4700, 5300, 5900, 6500, 7600, 8200], reduce);
  const shown = Math.min(p, 4);
  const answered = Math.max(0, Math.min(p - 5, 4));
  const consultas = [0, 12, 27, 41, 58][shown] - [0, 15, 30, 45, 58][answered];
  const buyRef = useRef(null);
  return (
    <div className="scene scene--redes">
      <div className="mock-panel">
        <div className="mock-panel__head">
          <span>Mensajes</span>
          <span className="mock-pill mock-pill--alert">
            <Counter value={Math.max(consultas, 0)} /> sin responder
          </span>
        </div>
        <ul className="dm-list">
          {DMS.slice(0, shown).map(([who, msg], n) => (
            <motion.li
              key={who}
              className={`dm ${n < answered ? 'is-done' : ''}`}
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: n < answered ? 0.45 : 1, y: 0, scale: 1 }}
              transition={{ duration: 0.5, ease }}
            >
              <span className="dm__avatar">{who[0]}</span>
              <span className="dm__body">
                <strong>{who}</strong>
                <span>{msg}</span>
              </span>
              <Check on={n < answered} />
            </motion.li>
          ))}
        </ul>
      </div>

      <AnimatePresence>
        {p >= 5 && (
          <motion.div
            className="mock-panel product"
            initial={{ opacity: 0, x: 40, rotate: 2 }}
            animate={{ opacity: 1, x: 0, rotate: 0 }}
            transition={{ duration: 0.7, ease }}
          >
            <div className="product__img" aria-hidden>
              <span />
            </div>
            <div className="product__info">
              <p className="product__name">Vela de soja · Bosque</p>
              <p className="product__price">$ 12.500</p>
              <ul className="product__chips">
                {RESPUESTAS.map((r, n) => (
                  <motion.li key={r} initial={false} animate={{ opacity: n < answered ? 1 : 0.35 }}>
                    <Check on={n < answered} /> {r}
                  </motion.li>
                ))}
              </ul>
              <motion.span ref={buyRef} className="product__buy" animate={{ scale: p >= 10 ? [1, 0.94, 1] : 1 }}>
                Comprar
              </motion.span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {p >= 11 && (
          <motion.div className="mock-toast" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <span className="mock-toast__dot" /> Nueva venta · $ 12.500
          </motion.div>
        )}
      </AnimatePresence>

      {!reduce && <Cursor stageRef={stageRef} targetRef={buyRef} visible={p >= 9 && p < 11} clicking={p === 10} />}
    </div>
  );
}

/* ───────── Escena 2: los pasos se ordenan solos ───────── */
const PASOS = [
  'Definí qué vendés y a quién',
  'Calculá costos y precios',
  'Elegí medios de pago',
  'Configurá tus envíos',
  'Cargá tus primeros productos',
  'Publicá y compartí tu tienda',
];
const DESORDEN = [3, 0, 5, 1, 4, 2];
const GIROS = [-3, 2, -1.5, 3, -2.5, 1.5];

function SceneOrden({ reduce }) {
  const p = usePhases([1300, 2300, 2900, 3500, 4100, 4700, 5300, 6200], reduce);
  const ordered = p >= 1;
  const done = Math.max(0, Math.min(p - 1, 6));
  const order = ordered ? [0, 1, 2, 3, 4, 5] : DESORDEN;
  return (
    <div className="scene scene--orden">
      <div className="mock-panel mock-panel--wide">
        <div className="mock-panel__head">
          <span>Tu hoja de ruta</span>
          <span className="mock-pill">
            Paso <Counter value={Math.min(done + (done < 6 ? 1 : 0), 6)} /> de 6
          </span>
        </div>
        <div className="roadmap__bar">
          <motion.span initial={false} animate={{ scaleX: done / 6 }} transition={{ duration: 0.5, ease }} />
        </div>
        <ol className="roadmap">
          {order.map((idx, pos) => (
            <motion.li
              key={idx}
              layout
              className={`roadmap__item ${idx < done ? 'is-done' : ''} ${idx === done && ordered ? 'is-now' : ''}`}
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0, rotate: ordered ? 0 : GIROS[pos], x: ordered ? 0 : (pos % 2 ? 14 : -10) }}
              transition={{ layout: { duration: 0.8, ease }, default: { duration: 0.6, ease, delay: ordered ? 0 : pos * 0.08 } }}
            >
              <span className="roadmap__n">{ordered ? String(idx + 1).padStart(2, '0') : '??'}</span>
              <span className="roadmap__t">{PASOS[idx]}</span>
              <Check on={idx < done} />
            </motion.li>
          ))}
        </ol>
        <AnimatePresence>
          {p >= 8 && (
            <motion.p className="mock-banner" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              Lista para tu primera venta
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ───────── Escena 3: del ruido a tu foco ───────── */
const TEMAS = [
  ['SEO', 0],
  ['Meta Ads', 0],
  ['Medios de pago', 1],
  ['Dropshipping', 0],
  ['TikTok Shop', 0],
  ['Píxel', 0],
  ['Envíos', 1],
  ['CRM', 0],
  ['Email marketing', 0],
  ['Fotos de producto', 1],
  ['Remarketing', 0],
  ['Marketplaces', 0],
  ['Google Ads', 0],
  ['Influencers', 0],
  ['ERP', 0],
];
const ETAPAS = ['Empezando', 'Vendiendo', 'Creciendo'];

function SceneFoco({ reduce, stageRef }) {
  const p = usePhases([2000, 2800, 3100, 4400, 6000], reduce);
  const picked = p >= 2;
  const filtered = p >= 3;
  const moved = p >= 4;
  const etapaRef = useRef(null);
  return (
    <div className="scene scene--foco">
      <div className="mock-panel mock-panel--wide">
        <div className="mock-panel__head">
          <span>¿En qué etapa estás?</span>
          <div className="seg" role="presentation">
            {ETAPAS.map((e, n) => (
              <span key={e} ref={n === 0 ? etapaRef : undefined} className={`seg__opt ${picked && n === 0 ? 'is-on' : ''}`}>
                {picked && n === 0 && <motion.span layoutId="seg-bg" className="seg__bg" />}
                <span className="seg__txt">{e}</span>
              </span>
            ))}
          </div>
        </div>
        <LayoutGroup>
          <div className="cloud">
            {TEMAS.map(([t, rel], n) =>
              rel && moved ? null : (
                <motion.span
                  key={t}
                  layoutId={`tema-${t}`}
                  className={`chip ${rel && filtered ? 'chip--on' : ''}`}
                  initial={reduce ? false : { opacity: 0, scale: 0.6 }}
                  animate={
                    filtered && !rel
                      ? { opacity: 0.18, scale: 0.92, filter: 'blur(1.5px)', y: 0 }
                      : reduce || filtered
                        ? { opacity: 1, scale: 1, filter: 'blur(0px)', y: 0 }
                        : { opacity: 1, scale: 1, filter: 'blur(0px)', y: [0, n % 2 ? -5 : 5, 0] }
                  }
                  transition={{
                    layout: { duration: 0.8, ease },
                    opacity: { duration: 0.5, delay: filtered ? 0 : n * 0.06 },
                    scale: { duration: 0.5, delay: filtered ? 0 : n * 0.06 },
                    y: { duration: 2 + (n % 3) * 0.4, repeat: Infinity, ease: 'easeInOut' },
                  }}
                >
                  {t}
                </motion.span>
              ),
            )}
          </div>
          <div className="focus">
            <p className="focus__label">Tu foco ahora</p>
            <div className="focus__list">
              {moved &&
                TEMAS.filter(([, rel]) => rel).map(([t]) => (
                  <motion.span key={t} layoutId={`tema-${t}`} className="chip chip--on chip--big" transition={{ duration: 0.8, ease }}>
                    <Check on /> {t}
                  </motion.span>
                ))}
            </div>
            <AnimatePresence>
              {p >= 5 && (
                <motion.p className="focus__note" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  El resto, cuando lo necesites.
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </LayoutGroup>
      </div>
      {!reduce && <Cursor stageRef={stageRef} targetRef={etapaRef} visible={p >= 1 && p < 3} clicking={p === 2} />}
    </div>
  );
}

/* ───────── Escena 4: dónde se pierde la venta ───────── */
const REVISAR = ['Precio y envío visibles antes de pagar', 'Fotos que muestran el producto', 'Medios de pago que tu cliente usa'];

function SceneVentas({ reduce }) {
  const p = usePhases([1500, 2600, 3400, 4200, 5400], reduce);
  const fixed = p >= 5;
  const funnel = [
    ['Seguidores', 8400, 100],
    ['Visitas', 2130, 62],
    ['Carritos', 96, 30],
    ['Ventas', fixed ? 23 : 0, fixed ? 18 : 2],
  ];
  return (
    <div className="scene scene--ventas">
      <div className="mock-panel">
        <div className="mock-panel__head">
          <span>Últimos 30 días</span>
          <span className={`mock-pill ${fixed ? 'mock-pill--ok' : ''}`}>{fixed ? '▲ Vendiendo' : 'Sin ventas'}</span>
        </div>
        <ul className="funnel">
          {funnel.map(([k, v, w], n) => (
            <li key={k} className={`funnel__row ${n === 3 ? 'funnel__row--sales' : ''}`}>
              <span className="funnel__k">{k}</span>
              <span className="funnel__track">
                <motion.span
                  className="funnel__fill"
                  initial={reduce ? false : { scaleX: 0 }}
                  animate={{ scaleX: w / 100 }}
                  transition={{ duration: 0.9, ease, delay: fixed ? 0 : 0.2 + n * 0.15 }}
                />
              </span>
              <span className="funnel__v">
                <Counter value={v} />
              </span>
              {n === 3 && p >= 1 && !fixed && (
                <motion.span className="funnel__leak" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}>
                  Se van acá
                </motion.span>
              )}
            </li>
          ))}
        </ul>
        <svg className="spark" viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden>
          <motion.path
            d="M0 36 L30 35 L60 36 L90 34 L110 28 L130 24 L150 17 L170 12 L200 4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            initial={false}
            animate={{ pathLength: fixed ? 1 : 0.42, opacity: fixed ? 1 : 0.35 }}
            transition={{ duration: 1.2, ease }}
          />
        </svg>
      </div>
      <div className="mock-panel review">
        <p className="mock-panel__head">
          <span>Qué revisar primero</span>
        </p>
        <ul className="review__list">
          {REVISAR.map((r, n) => (
            <motion.li key={r} initial={false} animate={{ opacity: p >= n + 2 ? 1 : 0.3, x: p >= n + 2 ? 0 : 8 }} transition={{ duration: 0.5, ease }}>
              <Check on={p >= n + 2} /> {r}
            </motion.li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ───────── Escena 5: el foro (cierre con invitación) ───────── */
const FORO = [
  ['M', 'Tengo visitas pero casi nadie compra.'],
  ['J', '¿Cómo calculo el precio con el envío?'],
  ['S', '¿Instagram o tienda propia?'],
];
const BORRADOR = 'Mi principal desafío es…';

function SceneForo({ reduce }) {
  const held = useContext(Hold);
  const p = usePhases([300, 900, 1500, 2300], reduce);
  const [typed, setTyped] = useState(reduce ? BORRADOR.length : 0);
  useEffect(() => {
    if (reduce || held || p < 4) return;
    const t = setInterval(() => setTyped((n) => (n >= BORRADOR.length ? n : n + 1)), 55);
    return () => clearInterval(t);
  }, [p, reduce, held]);
  const done = typed >= BORRADOR.length;
  return (
    <div className="scene scene--foro">
      <div className="mock-panel mock-panel--wide foro">
        <div className="mock-panel__head">
          <span>Foro de la comunidad</span>
          <span className="mock-pill">
            <span className="live-dot" /> En vivo
          </span>
        </div>
        <ul className="foro__notes">
          {FORO.map(([who, msg], n) => (
            <motion.li
              key={who}
              className={`foro__note foro__note--${n}`}
              initial={reduce ? false : { opacity: 0, y: 24, rotate: 0 }}
              animate={p > n ? { opacity: 1, y: 0, rotate: [-2, 1.5, -1][n] } : { opacity: 0, y: 24 }}
              transition={{ type: 'spring', stiffness: 120, damping: 14 }}
            >
              <p>{msg}</p>
              <span className="foro__who">{who}</span>
            </motion.li>
          ))}
        </ul>
        <motion.div className="foro__composer" initial={false} animate={{ opacity: p >= 3 ? 1 : 0, y: p >= 3 ? 0 : 12 }} transition={{ duration: 0.5, ease }}>
          <span className="foro__input">
            {BORRADOR.slice(0, typed)}
            <span className="foro__caret" />
          </span>
          <motion.span
            className="product__buy foro__send"
            animate={done && !reduce ? { scale: [1, 1.06, 1] } : { scale: 1 }}
            transition={done ? { duration: 1.4, repeat: Infinity, ease: 'easeInOut' } : undefined}
          >
            Publicar
          </motion.span>
        </motion.div>
      </div>
    </div>
  );
}

/* ───────── Hero ───────── */
export default function HeroStory() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false); // mouse encima: no cambia de capítulo
  const [held, setHeld] = useState(false); // dedo apretado: se frena todo
  const reduce = useReducedMotion();
  const stageRef = useRef(null);
  const heroRef = useRef(null);
  const auto = !paused && !held && !reduce && i < LAST;
  // Al salir de pantalla, el hero se achica apenas y la sección siguiente se le apoya encima.
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 0.92]);
  const heroRadius = useTransform(scrollYProgress, [0, 1], [0, 48]);
  const ch = CHAPTERS[i];
  const go = (n) => setI((n + CHAPTERS.length) % CHAPTERS.length);

  // Reloj del capítulo: se puede pausar y retomar donde quedó.
  const fill = useMotionValue(0);
  const clock = useRef({ i, elapsed: 0 });
  useEffect(() => {
    if (clock.current.i !== i) {
      clock.current = { i, elapsed: 0 };
      fill.set(0);
    }
    if (!auto) return;
    const remaining = Math.max(0, ch.ms - clock.current.elapsed);
    const start = performance.now();
    const ctrl = animate(fill, 1, { duration: remaining / 1000, ease: 'linear' });
    const t = setTimeout(() => go(i + 1), remaining);
    return () => {
      clock.current.elapsed += performance.now() - start;
      ctrl.stop();
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, auto]);

  // Mantener apretado = pausa (para leer con calma). Un toque corto o deslizar no pausa.
  const holdTimer = useRef(null);
  const downAt = useRef(null);
  const startHold = (e) => {
    if (reduce) return;
    downAt.current = { x: e.clientX, y: e.clientY };
    clearTimeout(holdTimer.current);
    holdTimer.current = setTimeout(() => setHeld(true), 220);
  };
  const moveHold = (e) => {
    if (!downAt.current || held) return;
    if (Math.hypot(e.clientX - downAt.current.x, e.clientY - downAt.current.y) > 10) endHold();
  };
  const endHold = () => {
    clearTimeout(holdTimer.current);
    downAt.current = null;
    setHeld(false);
  };

  return (
    <motion.section ref={heroRef} className="hero hero--story" id="top" style={reduce ? undefined : { scale: heroScale, borderRadius: heroRadius }}>
      <div
        className="story"
        role="region"
        aria-roledescription="carrusel"
        aria-label="Las dudas más comunes al vender online"
        onPointerEnter={(e) => e.pointerType === 'mouse' && setPaused(true)}
        onPointerLeave={(e) => e.pointerType === 'mouse' && setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        <div className="story__head" aria-live="polite">
          <p className="story__chapter" style={{ visibility: i === LAST ? 'hidden' : undefined }}>
            <span className="story__dots" aria-hidden>
              {CHAPTERS.slice(0, LAST).map((_, n) => (
                <motion.span key={n} animate={{ width: n === i ? 22 : 6, opacity: n === i ? 1 : 0.4 }} transition={{ duration: 0.5, ease }} />
              ))}
            </span>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
                {String(i + 1).padStart(2, '0')} / {ch.label ?? ''}
              </motion.span>
            </AnimatePresence>
          </p>
          <SplitTitle key={i} as="h2" className="story__title" text={ch.title} immediate />
        </div>

        <motion.div
          ref={stageRef}
          className="stage"
          initial={{ opacity: 0, y: 40, rotateX: 8 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: 1, ease, delay: 0.2 }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.15}
          onDragEnd={(_, info) => {
            if (info.offset.x < -60) go(i + 1);
            else if (info.offset.x > 60) go(i - 1);
          }}
          onPointerDown={startHold}
          onPointerMove={moveHold}
          onPointerUp={endHold}
          onPointerCancel={endHold}
          onPointerLeave={endHold}
          onContextMenu={(e) => e.preventDefault()}
        >
          <AnimatePresence>
            {held && (
              <motion.span
                className="stage__paused"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
              >
                <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden>
                  <rect x="2" y="1.5" width="2.6" height="9" rx="1" fill="currentColor" />
                  <rect x="7.4" y="1.5" width="2.6" height="9" rx="1" fill="currentColor" />
                </svg>
                Pausa
              </motion.span>
            )}
          </AnimatePresence>
          <div className="stage__chrome" aria-hidden>
            <span className="stage__lights">
              <i />
              <i />
              <i />
            </span>
            <span className="stage__url">tutienda.com</span>
          </div>
          <div className="stage__screen" aria-hidden>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={i}
                className="stage__scene"
                initial={{ opacity: 0, y: 16, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -16, filter: 'blur(6px)' }}
                transition={{ duration: 0.45, ease }}
              >
                <Hold.Provider value={held}>
                  <ch.Scene reduce={reduce} stageRef={stageRef} />
                </Hold.Provider>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>

        <div className="story__foot">
          <AnimatePresence mode="wait" initial={false}>
            {ch.cta ? (
              <motion.div
                key="cta"
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.6, ease, delay: 0.5 }}
              >
                <Magnetic href="#muro" className="btn btn--primary-inv story__cta" data-cta="hero-foro">
                  {ch.cta} <Arrow />
                </Magnetic>
              </motion.div>
            ) : (
              <motion.p
                key={i}
                className="story__fix"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.5, ease, delay: 0.3 }}
              >
                <Arrow /> {ch.fix}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <div className="banners__nav" role="tablist" aria-label="Elegí una duda">
          {CHAPTERS.slice(0, LAST).map((x, n) => (
            <button
              key={x.label}
              type="button"
              role="tab"
              aria-selected={n === i}
              className={`banners__tab ${n === i ? 'is-on' : ''}`}
              onClick={() => setI(n)}
            >
              <span className="banners__bar">
                {n < i || (n === i && reduce) ? (
                  <span className="banners__fill" />
                ) : n === i ? (
                  <motion.span className="banners__fill" style={{ scaleX: fill }} />
                ) : null}
              </span>
              <span className="banners__label">{x.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="hero__strip">
        <div>
          <motion.h1 className="hero__title" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.8 }}>
            Llevá tu negocio al mundo online, <span className="it">paso a paso.</span>
          </motion.h1>
          <motion.p className="hero__sub" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 0.8 }}>
            Te acompaño desde la primera decisión hasta tu primera venta.
          </motion.p>
        </div>
        <motion.div className="hero__ctas" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.8 }}>
          <Magnetic href="#contacto" className="btn btn--primary-inv" data-cta="hero-dudas">
            Compartí tus dudas conmigo
          </Magnetic>
          <Magnetic href={CONTACT.instagram} target="_blank" rel="noreferrer" className="cta" data-cta="hero-instagram">
            Seguime en Instagram <Arrow />
          </Magnetic>
        </motion.div>
      </div>
    </motion.section>
  );
}
