import { useEffect, useMemo, useRef, useState } from 'react';
import { useTheme } from '@/hooks/useTheme';
import { useQuery } from '@tanstack/react-query';
import { landingApi } from '@/api/landings';
import { ArrowRightIcon, ChevronDownIcon, GlobeIcon, LockIcon, MoonIcon, ServerIcon, ShieldIcon, SunIcon } from '@/components/icons';
import './public-landing.css';

const LANDING_SLUG = import.meta.env.VITE_PUBLIC_LANDING_SLUG || 'mdpn';
const RAMP = ' .,:;irsXA253hMHGS#9B&@';

const features = [
  { icon: LockIcon, title: 'Защищённый канал', description: 'VPN шифрует соединение между устройством и сервером. Это особенно полезно при подключении через общественный Wi-Fi.' },
  { icon: GlobeIcon, title: 'Доступ через VPN', description: 'Интернет-трафик проходит через выбранную VPN-инфраструктуру, помогая пользоваться нужными онлайн-ресурсами.' },
  { icon: ServerIcon, title: 'Устройства по тарифу', description: 'Выберите подходящее количество подключений. Ограничение устройств и срок подписки видны до оплаты.' },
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

/** A real-time luminance-to-glyph renderer. The moving light field is sampled into a character grid. */
function AsciiField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d', { alpha: false });
    if (!canvas || !context) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let raf = 0;
    let width = 0;
    let height = 0;
    const cellW = 9;
    const cellH = 14;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, Math.floor(rect.width / cellW));
      height = Math.max(1, Math.floor(rect.height / cellH));
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    const render = () => {
      const rect = canvas.getBoundingClientRect();
      context.fillStyle = '#080a12';
      context.fillRect(0, 0, rect.width, rect.height);
      context.font = '10px "Kibernetyk Mono", monospace';
      context.textBaseline = 'top';
      const t = reduced ? 0.8 : frame * 0.012;
      const cx = width * (0.53 + Math.sin(t * 0.31) * 0.035);
      const cy = height * (0.48 + Math.cos(t * 0.23) * 0.035);
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const nx = (x - cx) / Math.max(1, width * 0.44);
          const ny = (y - cy) / Math.max(1, height * 0.48);
          const radius = Math.sqrt(nx * nx + ny * ny);
          const angle = Math.atan2(ny, nx);
          const wave = Math.sin(radius * 19 - t * 1.6 + Math.sin(angle * 4 + t) * 1.4);
          const contour = Math.cos(angle * 7 - radius * 9 + t * 0.65);
          const glow = Math.max(0, 1 - radius) * (0.48 + 0.24 * wave + 0.18 * contour);
          const grain = Math.sin(x * 12.9898 + y * 78.233 + t * 3.1) * 0.035;
          const luminance = Math.max(0, Math.min(1, glow + grain));
          if (luminance < 0.08) continue;
          const glyph = RAMP[Math.min(RAMP.length - 1, Math.floor(luminance * (RAMP.length - 1)))];
          const hue = 255 + Math.round(luminance * 15);
          context.fillStyle = `rgba(${hue},${Math.round(222 + luminance * 28)},255,${0.18 + luminance * 0.82})`;
          context.fillText(glyph, x * cellW, y * cellH);
        }
      }
      frame += 1;
      if (!reduced) raf = requestAnimationFrame(render);
    };
    render();
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className="pl-ascii-canvas" aria-label="Анимированная ASCII-композиция MDPN" />;
}

export default function PublicLanding() {
  const { theme, toggleTheme, canToggle } = useTheme();
  const light = theme === 'light';
  const [selectedPeriods, setSelectedPeriods] = useState<Record<number, number>>({});
  const configQuery = useQuery({
    queryKey: ['public-landing-config', LANDING_SLUG],
    queryFn: () => landingApi.getConfig(LANDING_SLUG),
    retry: false,
    staleTime: 60_000,
  });
  const config = configQuery.data;
  const tariffs = useMemo(() => config?.tariffs ?? [], [config]);
  const title = config?.title?.trim() || 'Интернет.\nБез границ.';
  const subtitle = config?.subtitle?.trim() || 'Личное VPN-подключение для повседневных задач. Защищённый канал, понятные тарифы и управление подпиской в одном месте.';

  return (
    <main className={`public-landing ${light ? 'pl-light' : 'pl-dark'}`}>
      <div className="pl-noise" aria-hidden="true" />
      <header className="pl-header">
        <a className="pl-brand" href="/" aria-label="MDPN — главная"><span className="pl-brand-symbol">M<span>/</span></span><span>MDPN</span></a>
        <nav className="pl-nav" aria-label="Навигация"><a href="#about">О сервисе</a><a href="#plans">Тарифы</a><a href="#start">Подключение</a></nav>
        <div className="pl-header-actions">
          <button className="pl-theme-toggle" type="button" onClick={toggleTheme} disabled={!canToggle} aria-label={light ? 'Включить тёмную тему' : 'Включить светлую тему'}>{light ? <MoonIcon className="pl-icon" /> : <SunIcon className="pl-icon" />}</button>
          <a className="pl-account-link" href="/login">Кабинет <ArrowRightIcon className="pl-icon" /></a>
        </div>
      </header>

      <section className="pl-hero">
        <div className="pl-hero-content">
          <div className="pl-kicker"><span className="pl-status-dot" /> ЛИЧНАЯ СЕТЬ / MDPN <span className="pl-kicker-line" /></div>
          <h1>{title.split('\n').map((line, index) => <span key={index}>{line}{index === 0 && title.includes('\n') ? <br /> : null}</span>)}</h1>
          <p className="pl-hero-lead">{subtitle}</p>
          <div className="pl-hero-actions"><a className="pl-button-primary" href="#plans">Подобрать тариф <ArrowRightIcon className="pl-icon" /></a><a className="pl-button-text" href="#about">Как это работает <ChevronDownIcon className="pl-icon" /></a></div>
          <div className="pl-hero-meta"><span><ShieldIcon className="pl-icon" /> Защищённое соединение</span><span><LockIcon className="pl-icon" /> Условия до оплаты</span></div>
        </div>
        <div className="pl-visual" aria-label="Движущаяся ASCII-визуализация"><div className="pl-visual-top"><span>FIG. 01 / SIGNAL FIELD</span><span>MDPN—01</span></div><AsciiField /><div className="pl-visual-bottom"><span>ENCRYPTED ROUTE</span><span className="pl-visual-live"><i /> LIVE RENDER</span></div><div className="pl-visual-coordinate">50°27' N / 30°31' E</div></div>
        <div className="pl-hero-index">01 — PRIVATE NETWORK</div>
      </section>

      <section className="pl-about" id="about">
        <div className="pl-section-heading"><div><div className="pl-kicker">01 / ПРИНЦИП РАБОТЫ</div><h2>Ваш трафик.<br /><em>Ваш маршрут.</em></h2></div><p>MDPN направляет интернет-трафик через VPN-сервер и защищает соединение между вашим устройством и сервером.</p></div>
        <div className="pl-feature-grid">
          {(config?.features?.length ? config.features : features).map((feature, index) => {
            const Icon = features[index % features.length].icon;
            return <article className="pl-feature" key={`${feature.title}-${index}`}><div className="pl-feature-top"><span>0{index + 1}</span><Icon className="pl-icon" /></div><h3>{feature.title}</h3><p>{feature.description}</p></article>;
          })}
        </div>
      </section>

      <section className="pl-plans" id="plans">
        <div className="pl-section-heading"><div><div className="pl-kicker">02 / ПОДПИСКА</div><h2>Выберите<br /><em>свой план.</em></h2></div><p>Стоимость, срок действия и число устройств указаны до оформления. Выбранные параметры сохранятся при переходе к оплате.</p></div>
        {configQuery.isLoading ? <div className="pl-state">ЗАГРУЗКА ТАРИФОВ…</div> : configQuery.isError ? <div className="pl-state"><h3>Не удалось загрузить тарифы</h3><p>Попробуйте обновить страницу или откройте личный кабинет.</p><a href="/login">Открыть кабинет <ArrowRightIcon className="pl-icon" /></a></div> : tariffs.length ? <div className="pl-plan-grid">
          {tariffs.map((tariff) => {
            const periods = [...tariff.periods].sort((a, b) => a.days - b.days);
            const selected = periods.find((period) => period.days === selectedPeriods[tariff.id]) || periods[0];
            return <article className={`pl-plan ${tariff.is_highlighted ? 'pl-plan-featured' : ''}`} key={tariff.id}>
              <div className="pl-plan-top"><span>MDPN / PLAN</span>{tariff.is_highlighted && <b>РЕКОМЕНДУЕМ</b>}</div><h3>{tariff.name}</h3>{tariff.description && <p className="pl-plan-description">{tariff.description}</p>}
              <div className="pl-plan-specs"><span><LockIcon className="pl-icon" />{tariff.traffic_limit_gb > 0 ? `${tariff.traffic_limit_gb} ГБ трафика` : 'Безлимитный трафик'}</span><span><GlobeIcon className="pl-icon" />{tariff.device_limit > 0 ? `До ${tariff.device_limit} устройств` : 'Число устройств по условиям тарифа'}</span></div>
              {selected ? <><label htmlFor={`pl-period-${tariff.id}`}>СРОК ПОДПИСКИ</label>{periods.length > 1 ? <select id={`pl-period-${tariff.id}`} value={selected.days} onChange={(event) => setSelectedPeriods((current) => ({ ...current, [tariff.id]: Number(event.target.value) }))}>{periods.map((period) => <option key={period.days} value={period.days}>{periodLabel(period.days)}</option>)}</select> : <div className="pl-period-single">{periodLabel(selected.days)}</div>}<div className="pl-price">{selected.price_label}<small> / {periodLabel(selected.days)}</small></div></> : <p>Варианты срока пока не настроены.</p>}
              <a className="pl-plan-cta" href={`/buy/${encodeURIComponent(LANDING_SLUG)}?tariff_id=${tariff.id}&period_days=${selected?.days ?? 0}`} aria-disabled={!selected}>Выбрать тариф <ArrowRightIcon className="pl-icon" /></a>
            </article>;
          })}
        </div> : <div className="pl-state"><h3>Тарифы пока не опубликованы</h3><p>Доступные варианты подключения появятся здесь после настройки.</p></div>}
      </section>

      <section className="pl-start" id="start"><div className="pl-section-heading"><div><div className="pl-kicker">03 / ПОДКЛЮЧЕНИЕ</div><h2>Три шага<br /><em>до сети.</em></h2></div><p>Оформление проходит через личный кабинет. После оплаты там будут доступны настройки подключения.</p></div>
        <div className="pl-steps"><article><span>01</span><div><h3>Выберите тариф</h3><p>Укажите срок подписки и число устройств.</p></div><ArrowRightIcon className="pl-icon" /></article><article><span>02</span><div><h3>Оплатите доступ</h3><p>Выберите доступный способ оплаты на странице оформления.</p></div><ArrowRightIcon className="pl-icon" /></article><article><span>03</span><div><h3>Подключите устройство</h3><p>Получите настройки и следуйте инструкции в кабинете.</p></div><ArrowRightIcon className="pl-icon" /></article></div>
      </section>
      <footer className="pl-footer"><a className="pl-brand" href="/"><span className="pl-brand-symbol">M<span>/</span></span><span>MDPN</span></a><div><a href="/privacy">Конфиденциальность</a><a href="/offer">Условия использования</a><a href="/login">Личный кабинет</a></div><small>© {new Date().getFullYear()} MDPN</small></footer>
    </main>
  );
}
