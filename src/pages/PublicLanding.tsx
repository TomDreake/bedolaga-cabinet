import { useEffect, useMemo, useRef, useState } from 'react';
import { useTheme } from '@/hooks/useTheme';
import { useQuery } from '@tanstack/react-query';
import { landingApi } from '@/api/landings';
import { ArrowRightIcon, GlobeIcon, LockIcon, MoonIcon, ServerIcon, ShieldIcon, SunIcon } from '@/components/icons';
import './public-landing.css';

const LANDING_SLUG = import.meta.env.VITE_PUBLIC_LANDING_SLUG || 'mdpn';
const RAMP = ' .,:;!+*abcdefghijklmnopqrstuvwxyz0123456789#$%&@';
const features = [
  { icon: LockIcon, title: 'Шифрование соединения', description: 'VPN создаёт защищённый канал между устройством и сервером, в том числе при подключении через общественные сети.' },
  { icon: GlobeIcon, title: 'Маршрут через сервер', description: 'Ваш интернет-трафик проходит через VPN-инфраструктуру, а не напрямую через локальную сеть.' },
  { icon: ServerIcon, title: 'Подключение устройств', description: 'Количество одновременных подключений и срок действия указаны в выбранном тарифе.' },
];
function periodLabel(days: number) {
  if (days === 1) return '1 день';
  if (days === 30) return '1 месяц';
  if (days === 90) return '3 месяца';
  if (days === 120) return '4 месяца';
  if (days === 180) return '6 месяцев';
  if (days === 270) return '9 месяцев';
  if (days === 365) return '12 месяцев';
  return `${days} дней`;
}
function AsciiField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, tick = 0, cols = 0, rows = 0;
    const cw = 8, ch = 12;
    const resize = () => {
      const rect = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      cols = Math.floor(rect.width / cw); rows = Math.floor(rect.height / ch);
      canvas.width = Math.floor(rect.width * dpr); canvas.height = Math.floor(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const observer = new ResizeObserver(resize); observer.observe(canvas);
    const draw = () => {
      const rect = canvas.getBoundingClientRect(); ctx.clearRect(0, 0, rect.width, rect.height);
      ctx.font = '9px "Kibernetyk Mono", monospace'; ctx.textBaseline = 'top';
      const t = reduced ? .6 : tick * .018, cx = cols * (.5 + Math.sin(t * .17) * .025), cy = rows * .5;
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const px = (x - cx) / Math.max(1, cols * .47), py = (y - cy) / Math.max(1, rows * .48);
        const radius = Math.sqrt(px * px + py * py), angle = Math.atan2(py, px);
        const spiral = Math.sin(radius * 28 - angle * 5 - t * 1.8);
        const rings = Math.cos(radius * 45 + t * 1.1 + Math.sin(angle * 3) * 2);
        const core = Math.max(0, 1 - radius * .9);
        const edge = Math.exp(-Math.pow((radius - (.56 + .035 * Math.sin(angle * 5 - t))) * 13, 2));
        const value = Math.max(0, Math.min(1, core * (.42 + spiral * .22 + rings * .12) + edge * .9));
        if (value < .1) continue;
        const glyph = RAMP[Math.min(RAMP.length - 1, Math.floor(value * (RAMP.length - 1)))];
        ctx.fillStyle = `rgba(${Math.round(132 + value * 110)},${Math.round(118 + value * 116)},255,${.12 + value * .88})`;
        ctx.fillText(glyph, x * cw, y * ch);
      }
      tick++; if (!reduced) raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); observer.disconnect(); };
  }, []);
  return <canvas ref={canvasRef} className="pl-ascii-canvas" aria-label="Анимированная ASCII-сцена сетевого туннеля" />;
}
export default function PublicLanding() {
  const { theme, toggleTheme, canToggle } = useTheme();
  const light = theme === 'light';
  const [selectedPeriods, setSelectedPeriods] = useState<Record<number, number>>({});
  const configQuery = useQuery({ queryKey: ['public-landing-config', LANDING_SLUG], queryFn: () => landingApi.getConfig(LANDING_SLUG), retry: false, staleTime: 60_000 });
  const config = configQuery.data, tariffs = useMemo(() => config?.tariffs ?? [], [config]);
  const title = config?.title?.trim() || 'PRIVATE BY\nDESIGN.';
  const subtitle = config?.subtitle?.trim() || 'Личное VPN-подключение. Ваш трафик — по защищённому маршруту. Без лишних действий и непонятных условий.';
  return <main className={`public-landing ${light ? 'pl-light' : 'pl-dark'}`}>
    <div className="pl-grain" aria-hidden="true" />
    <header className="pl-topbar">
      <a className="pl-logo" href="/" aria-label="MDPN"><span className="pl-logo-glyph">M<span>_</span></span><span>MDPN</span></a>
      <div className="pl-topbar-center"><i /> PRIVATE NETWORK <b>/</b> PERSONAL ACCESS</div>
      <div className="pl-topbar-actions"><button type="button" className="pl-theme" onClick={toggleTheme} disabled={!canToggle} aria-label="Переключить тему">{light ? <MoonIcon className="pl-icon" /> : <SunIcon className="pl-icon" />}</button><a className="pl-login" href="/login">ACCOUNT <ArrowRightIcon className="pl-icon" /></a></div>
    </header>
    <section className="pl-entry">
      <div className="pl-entry-rail"><span>MDPN / 001</span><span>SECURE ROUTING SYSTEM</span><span>SCROLL TO EXPLORE ↓</span></div>
      <div className="pl-entry-copy"><div className="pl-overline"><span>01</span> YOUR NETWORK. YOUR RULES.</div><h1>{title.split('\n').map((line, i) => <span key={i}>{line}{i === 0 && title.includes('\n') ? <br /> : null}</span>)}</h1><p>{subtitle}</p><div className="pl-entry-actions"><a className="pl-cta" href="#plans">НАЙТИ СВОЙ МАРШРУТ <span>↗</span></a><span className="pl-entry-note">ПОДКЛЮЧЕНИЕ ЗА НЕСКОЛЬКО ШАГОВ</span></div></div>
      <div className="pl-orbit-stage"><div className="pl-orbit-label pl-orbit-label-a">01 / ENCRYPT</div><div className="pl-orbit-label pl-orbit-label-b">02 / ROUTE</div><div className="pl-orbit-ring pl-ring-a" /><div className="pl-orbit-ring pl-ring-b" /><div className="pl-orbit-ring pl-ring-c" /><div className="pl-orbit-core"><AsciiField /><div className="pl-core-cross">+</div></div><div className="pl-orbit-node pl-node-a"><i />DEVICE</div><div className="pl-orbit-node pl-node-b"><i />SERVER</div><div className="pl-orbit-caption">FIG. 001 <b>PRIVATE ROUTE</b></div></div>
      <div className="pl-entry-bottom"><span>ENCRYPTED CONNECTION</span><span>NO. 001 — MDPN</span><span>↓</span></div>
    </section>
    <section className="pl-manifesto" id="about"><div className="pl-manifesto-side">THE IDEA / 01</div><div className="pl-manifesto-main"><div className="pl-section-tag">01 — ЧТО ДЕЛАЕТ MDPN</div><h2>Интернет<br />идёт <em>своим</em><br />путём.</h2></div><div className="pl-manifesto-aside"><p>MDPN создаёт защищённый маршрут между вашим устройством и VPN-сервером. Лаконичный сервис, в котором главное — подключение и понятные условия.</p><div className="pl-facts"><div><b>01</b><span>Шифрование канала</span></div><div><b>02</b><span>Маршрут через VPN</span></div><div><b>03</b><span>Устройства по тарифу</span></div></div></div></section>
    <section className="pl-system"><div className="pl-system-head"><div className="pl-section-tag">02 — СИСТЕМА</div><span>WHAT YOU GET / MDPN</span></div><div className="pl-system-grid">{(config?.features?.length ? config.features : features).map((feature, index) => { const Icon = features[index % features.length].icon; return <article className="pl-system-item" key={`${feature.title}-${index}`}><div className="pl-system-number">0{index + 1}<Icon className="pl-icon" /></div><h3>{feature.title}</h3><p>{feature.description}</p><div className="pl-system-line" /></article>; })}</div></section>
    <section className="pl-pricing" id="plans"><div className="pl-pricing-head"><div><div className="pl-section-tag">03 — ДОСТУП</div><h2>Выбери<br /><em>свой уровень.</em></h2></div><p>Никаких скрытых условий. Срок, стоимость и количество устройств видны до оформления.</p></div>
      {configQuery.isLoading ? <div className="pl-empty">ЗАГРУЖАЕМ ДОСТУПНЫЕ ТАРИФЫ…</div> : configQuery.isError ? <div className="pl-empty"><b>НЕ УДАЛОСЬ ЗАГРУЗИТЬ ТАРИФЫ</b><p>Попробуйте обновить страницу или войдите в кабинет.</p><a href="/login">ОТКРЫТЬ КАБИНЕТ ↗</a></div> : tariffs.length ? <div className="pl-tariff-list">{tariffs.map((tariff, index) => { const periods = [...tariff.periods].sort((a,b) => a.days-b.days); const selected = periods.find((period) => period.days === selectedPeriods[tariff.id]) || periods[0]; return <article className={`pl-tariff-row ${tariff.is_highlighted ? 'is-featured' : ''}`} key={tariff.id}><div className="pl-tariff-index">0{index + 1}</div><div className="pl-tariff-name"><h3>{tariff.name}</h3>{tariff.description && <p>{tariff.description}</p>}</div><div className="pl-tariff-specs"><span>{tariff.traffic_limit_gb > 0 ? `${tariff.traffic_limit_gb} GB` : 'UNLIMITED'}</span><span>{tariff.device_limit > 0 ? `${tariff.device_limit} DEVICES` : 'DEVICES: PLAN'}</span></div><div className="pl-tariff-period">{selected ? <><label htmlFor={`pl-period-${tariff.id}`}>PERIOD</label>{periods.length > 1 ? <select id={`pl-period-${tariff.id}`} value={selected.days} onChange={(e) => setSelectedPeriods((current) => ({...current,[tariff.id]:Number(e.target.value)}))}>{periods.map((period) => <option key={period.days} value={period.days}>{periodLabel(period.days)}</option>)}</select> : <span>{periodLabel(selected.days)}</span>}</> : <span>Срок не настроен</span>}</div><div className="pl-tariff-price">{selected?.price_label ?? '—'}</div><a className="pl-tariff-buy" href={`/buy/${encodeURIComponent(LANDING_SLUG)}?tariff_id=${tariff.id}&period_days=${selected?.days ?? 0}`} aria-disabled={!selected}>↗</a></article>; })}</div> : <div className="pl-empty">ТАРИФЫ ПОКА НЕ ОПУБЛИКОВАНЫ</div>}
    </section>
    <section className="pl-protocol" id="start"><div className="pl-section-tag">04 — ПРОТОКОЛ ПОДКЛЮЧЕНИЯ</div><h2>Три шага.<br /><em>И ты в сети.</em></h2><div className="pl-protocol-steps"><div><b>01</b><h3>Выбери доступ</h3><p>Срок подписки и число устройств.</p></div><div><b>02</b><h3>Заверши оплату</h3><p>Выбери удобный способ на странице оформления.</p></div><div><b>03</b><h3>Подключись</h3><p>Настройки и инструкции будут в личном кабинете.</p></div></div><a href="/login" className="pl-final-link">ОТКРЫТЬ ЛИЧНЫЙ КАБИНЕТ <ArrowRightIcon className="pl-icon" /></a></section>
    <footer className="pl-footer"><a className="pl-logo" href="/"><span className="pl-logo-glyph">M<span>_</span></span><span>MDPN</span></a><div className="pl-footer-links"><a href="/privacy">Конфиденциальность</a><a href="/offer">Условия использования</a><a href="/login">Личный кабинет</a></div><span>© {new Date().getFullYear()} MDPN / PRIVATE NETWORK</span></footer>
  </main>;
}