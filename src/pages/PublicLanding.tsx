import { useEffect, useMemo, useRef, useState } from 'react';
import DOMPurify from 'dompurify';
import { useTheme } from '@/hooks/useTheme';
import { useQuery } from '@tanstack/react-query';
import { landingApi } from '@/api/landings';
import { fireAnalyticsEvent } from '@/hooks/useAnalyticsCounters';
import { AsciiOceanBackground } from '@/components/AsciiOceanBackground';
import { ArrowRightIcon, GlobeIcon, LockIcon, MoonIcon, NetworkIcon, ServerIcon, SunIcon } from '@/components/icons';
import './public-landing.css';

const LANDING_SLUG = import.meta.env.VITE_PUBLIC_LANDING_SLUG || 'mdpn';
const featureIconMap: Record<string, typeof NetworkIcon> = {
  network: NetworkIcon,
  routing: NetworkIcon,
  globe: GlobeIcon,
  lock: LockIcon,
  shield: LockIcon,
  server: ServerIcon,
};
function deviceLabel(count: number) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  const word = mod10 === 1 && mod100 !== 11 ? 'устройство' : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14) ? 'устройства' : 'устройств';
  return `${count} ${word}`;
}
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
export default function PublicLanding() {
  const { theme, toggleTheme, canToggle } = useTheme();
  const light = theme === 'light';
  const [selectedPeriods, setSelectedPeriods] = useState<Record<number, number>>({});
  const configQuery = useQuery({ queryKey: ['public-landing-config', LANDING_SLUG], queryFn: () => landingApi.getConfig(LANDING_SLUG), retry: false, staleTime: 60_000 });
  const config = configQuery.data, tariffs = useMemo(() => config?.tariffs ?? [], [config]);
  const features = useMemo(() => config?.features ?? [], [config]);
  const title = config?.title?.trim() || 'MDPN';
  const subtitle = config?.subtitle?.trim() || 'Личное VPN-подключение. Ваш трафик — по защищённому маршруту. Без лишних действий и непонятных условий.';
  const viewGoalFired = useRef(false);
  useEffect(() => {
    if (!config || viewGoalFired.current) return;
    if (config.analytics_view_enabled && config.analytics_view_goal?.trim()) {
      fireAnalyticsEvent(config.analytics_view_goal.trim());
    }
    viewGoalFired.current = true;
  }, [config?.analytics_view_enabled, config?.analytics_view_goal]);
  useEffect(() => {
    if (!config) return;
    const previousTitle = document.title;
    const nextTitle = config.meta_title?.trim() || config.title?.trim();
    if (nextTitle) document.title = nextTitle;

    let descriptionMeta = document.querySelector('meta[name="description"]') as HTMLMetaElement | null;
    const createdMeta = !descriptionMeta;
    if (!descriptionMeta) {
      descriptionMeta = document.createElement('meta');
      descriptionMeta.name = 'description';
      document.head.appendChild(descriptionMeta);
    }
    const previousDescription = descriptionMeta.content;
    if (config.meta_description?.trim()) descriptionMeta.content = config.meta_description.trim();

    return () => {
      document.title = previousTitle;
      if (descriptionMeta) {
        if (createdMeta) descriptionMeta.remove();
        else descriptionMeta.content = previousDescription;
      }
    };
  }, [config?.meta_title, config?.meta_description, config?.title]);
  return <main className={`public-landing ${light ? 'pl-light' : 'pl-dark'}`}>
    <AsciiOceanBackground theme={light ? "light" : "dark"} />
    <div className="pl-grain" aria-hidden="true" />
    <header className="pl-topbar">
      <a className="pl-logo" href="/" aria-label="mфn"><img src="/brand/mdpn-logo.png" alt="" /><span className="pl-wordmark">mфn</span></a>
      <nav className="pl-nav" aria-label="Основная навигация"><a href="#about">О СЕРВИСЕ</a><a href="#system">ПРЕИМУЩЕСТВА</a><a href="#plans">ТАРИФЫ</a><a href="#start">ПОДКЛЮЧЕНИЕ</a></nav>
      <div className="pl-topbar-actions"><button type="button" className="pl-theme" onClick={toggleTheme} disabled={!canToggle} aria-label="Переключить тему">{light ? <MoonIcon className="pl-icon" /> : <SunIcon className="pl-icon" />}</button><a className="pl-login" href="/login">ACCOUNT <ArrowRightIcon className="pl-icon" /></a></div>
    </header>
    <section className="pl-entry">
      <div className="pl-entry-rail"><span>mфn / 001</span><span>SECURE ROUTING SYSTEM</span><span>SCROLL TO EXPLORE ↓</span></div>
      <div className="pl-entry-copy"><div className="pl-overline"><span>01</span> PRIVATE ACCESS. CLEAR TERMS.</div>{config && <h1>{title.split('\n').map((line, i) => <span key={i}>{line}{i === 0 && title.includes('\n') ? <br /> : null}</span>)}</h1>}<p>{subtitle}</p><div className="pl-entry-actions"><a className="pl-cta" href="#plans">НАЙТИ СВОЙ МАРШРУТ <span>↗</span></a><span className="pl-entry-note">ПОДКЛЮЧЕНИЕ ЗА НЕСКОЛЬКО ШАГОВ</span></div></div>
      <div className="pl-entry-visual" aria-hidden="true"><span>mфn</span><b>PRIVATE<br />NETWORK</b></div>
      <div className="pl-entry-bottom"><span>ENCRYPTED CONNECTION</span><span>NO. 001 — mфn</span><span>↓</span></div>
    </section>
    <section className="pl-manifesto" id="about"><div className="pl-manifesto-side">THE IDEA / 01</div><div className="pl-manifesto-main"><div className="pl-section-tag">01 — ЧТО ДЕЛАЕТ mфn</div><h2><span>Интернет</span><span>идёт <em>своим</em></span><span>путём</span></h2></div><div className="pl-manifesto-aside"><p>mфn — VPN-сервис с продуманной маршрутизацией, защищённым соединением и выбором серверов для повседневного доступа к сети.</p></div></section>
    <section className="pl-network" aria-labelledby="pl-network-title"><div className="pl-network-heading"><div className="pl-section-tag">СЕТЬ mфn / 01</div><h2 id="pl-network-title"><span>Серверы</span><span><em>доступа</em></span></h2></div><div className="pl-network-content"><div className="pl-server-group"><b>ОСНОВНЫЕ ЛОКАЦИИ</b><div className="pl-server-pills"><span>🇩🇪 Германия</span><span>🇫🇮 Финляндия</span><span>🇳🇱 Нидерланды</span><span>🇵🇱 Польша</span><span>🇸🇪 Швеция</span><span>🇺🇸 США</span></div></div><div className="pl-server-group pl-server-lte"><div><b>LTE-МАРШРУТЫ</b><p>Отдельные маршруты для подключения через мобильные сети и в сетях с ограничениями. Доступность зависит от оператора и условий сети.</p></div><div className="pl-server-pills"><span>🇳🇱 Нидерланды <strong>LTE-01</strong></span><span>🇫🇮 Финляндия <strong>LTE-02</strong></span></div></div></div></section>
    <section className="pl-system" id="system"><div className="pl-system-head"><div className="pl-section-tag">02 — СИСТЕМА</div><span>WHAT YOU GET / mфn</span></div><div className="pl-system-grid">{features.map((feature, index) => { const Icon = featureIconMap[feature.icon?.toLowerCase()] ?? NetworkIcon; return <article className="pl-system-item" key={`${feature.title}-${index}`}><div className="pl-system-number">0{index + 1}<Icon className="pl-icon" /></div><h3>{feature.title}</h3><p>{feature.description}</p><div className="pl-system-line" /></article>; })}</div></section>
    <section className="pl-pricing" id="plans"><div className="pl-pricing-head"><div><div className="pl-section-tag">03 — ДОСТУП</div><h2>Выбери<br /><em>свой уровень.</em></h2></div><p>Никаких скрытых условий. Срок, стоимость и количество устройств видны до оформления.</p></div>
      {configQuery.isLoading ? <div className="pl-empty">ЗАГРУЖАЕМ ДОСТУПНЫЕ ТАРИФЫ…</div> : configQuery.isError ? <div className="pl-empty"><b>НЕ УДАЛОСЬ ЗАГРУЗИТЬ ТАРИФЫ</b><p>Попробуйте обновить страницу или войдите в кабинет.</p><a href="/login">ОТКРЫТЬ КАБИНЕТ ↗</a></div> : tariffs.length ? <div className="pl-tariff-list">{tariffs.map((tariff, index) => { const periods = [...tariff.periods].sort((a,b) => a.days-b.days); const selected = periods.find((period) => period.days === selectedPeriods[tariff.id]) || periods[0]; const titleMatch = tariff.name.match(/^(\p{Extended_Pictographic}(?:\uFE0F|\uFE0E)?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\uFE0E)?)*)\s*(.*)$/u); const tariffIcon = titleMatch?.[1]; const tariffTitle = titleMatch ? titleMatch[2] : tariff.name; return <article className={`pl-tariff-row ${tariff.is_highlighted ? 'is-featured' : ''}`} key={tariff.id}><div className="pl-tariff-index">0{index + 1}</div><div className="pl-tariff-name"><h3><span className="pl-tariff-title">{tariffIcon && <span className="pl-tariff-icon" aria-hidden="true">{tariffIcon}</span>}<span>{tariffTitle}</span></span>{tariff.is_highlighted && <small className="pl-tariff-badge">ВЫГОДНО</small>}</h3>{tariff.description && <p>{tariff.description}</p>}</div><div className="pl-tariff-meta"><div className="pl-tariff-specs"><span>{tariff.traffic_limit_gb > 0 ? `${tariff.traffic_limit_gb} GB` : 'БЕЗЛИМИТ'}</span><span>{tariff.device_limit > 0 ? deviceLabel(tariff.device_limit) : 'УСТРОЙСТВА: ПО ТАРИФУ'}</span></div><div className="pl-tariff-period">{selected ? <><label htmlFor={`pl-period-${tariff.id}`}>ПЕРИОД</label>{periods.length > 1 ? <select id={`pl-period-${tariff.id}`} value={selected.days} onChange={(e) => setSelectedPeriods((current) => ({...current,[tariff.id]:Number(e.target.value)}))}>{periods.map((period) => <option key={period.days} value={period.days}>{periodLabel(period.days)}</option>)}</select> : <span>{periodLabel(selected.days)}</span>}</> : <span>Срок не настроен</span>}</div></div><div className="pl-tariff-price">{selected && <>{selected.original_price_label && selected.original_price_kopeks != null && selected.original_price_kopeks > selected.price_kopeks && <span className="pl-tariff-old-price">{selected.original_price_label}</span>}<span>{selected.price_label}</span>{selected.discount_percent != null && selected.discount_percent > 0 && <small className="pl-discount-badge">−{selected.discount_percent}%</small>}{selected.is_highlighted && <small className="pl-period-badge">ВЫГОДНЫЙ ПЕРИОД</small>}</>}{!selected && '—'}</div><a className="pl-tariff-buy" href={`/buy/${encodeURIComponent(LANDING_SLUG)}?tariff_id=${tariff.id}&period_days=${selected?.days ?? 0}`} aria-disabled={!selected}>↗</a></article>; })}</div> : <div className="pl-empty">ТАРИФЫ ПОКА НЕ ОПУБЛИКОВАНЫ</div>}
    </section>
    <section className="pl-protocol" id="start"><div className="pl-section-tag">04 — ПРОТОКОЛ ПОДКЛЮЧЕНИЯ</div><h2>Три шага.<br /><em>И ты в сети.</em></h2><div className="pl-protocol-steps"><div><b>01</b><h3>Приобрети подписку</h3><p>Любым удобным для тебя способом.</p></div><div><b>02</b><h3>Добавь подписку в VPN-клиент</h3><p>Одним нажатием кнопки.</p></div><div><b>03</b><h3>Выбери сервер и подключись</h3><p>И ты в свободной сети.</p></div></div><a href="/login" className="pl-final-link">ОТКРЫТЬ ЛИЧНЫЙ КАБИНЕТ <ArrowRightIcon className="pl-icon" /></a></section>
    <footer className="pl-footer"><a className="pl-logo" href="/" aria-label="mфn"><img src="/brand/mdpn-logo.png" alt="mфn" /></a><div className="pl-footer-links"><a href="/privacy">Конфиденциальность</a><a href="/offer">Условия использования</a><a href="/login">Личный кабинет</a></div>{config?.footer_text?.trim() && <div className="pl-footer-managed" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(config.footer_text) }} />}<span>© {new Date().getFullYear()} mфn / PRIVATE NETWORK</span></footer>
  </main>;
}