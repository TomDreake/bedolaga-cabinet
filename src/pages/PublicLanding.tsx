import { useMemo, useState } from 'react';
import { useTheme } from '@/hooks/useTheme';
import { useQuery } from '@tanstack/react-query';
import { landingApi } from '@/api/landings';
import { ArrowRightIcon, ChevronDownIcon, GlobeIcon, LockIcon, MoonIcon, ServerIcon, ShieldIcon, SunIcon } from '@/components/icons';
import './public-landing.css';

const LANDING_SLUG = import.meta.env.VITE_PUBLIC_LANDING_SLUG || 'mdpn';

const features = [
  { icon: LockIcon, title: 'Защищённый канал', description: 'VPN шифрует соединение между устройством и сервером. Это особенно полезно при подключении через общественный Wi‑Fi.' },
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
  const title = config?.title?.trim() || 'Связь с миром.\nНа ваших условиях.';
  const subtitle = config?.subtitle?.trim() || 'MDPN — VPN-подключение для повседневного интернета. Выберите тариф, оплатите доступ и управляйте подпиской в личном кабинете.';

  return (
    <main className={`public-landing ${light ? 'pl-light' : 'pl-dark'}`}>
      <div className="pl-atmosphere" aria-hidden="true" />
      <div className="pl-grain" aria-hidden="true" />
      <div className="pl-koi-scene" aria-hidden="true">
        <pre className="pl-koi pl-koi-a">{`       ><(((°>\n   ><(((°>       ~ ~\n       ><(((°>\n  ~ ~          ><(((°>`}</pre>
        <pre className="pl-koi pl-koi-b">{`  ><(((°>\n          ><(((°>\n     ~ ~ ~ ~ ~ ~`}</pre>
        <pre className="pl-koi pl-koi-c">{`      ><(((°>       ><(((°>\n  ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~`}</pre>
      </div>

      <header className="pl-header">
        <a className="pl-brand" href="/" aria-label="MDPN — главная">
          <span className="pl-brand-mark">m<span>.</span></span>
          <span>mdpn</span>
        </a>
        <nav className="pl-nav" aria-label="Навигация">
          <a href="#about">О сервисе</a>
          <a href="#plans">Тарифы</a>
          <a href="#start">Как начать</a>
        </nav>
        <div className="pl-header-actions">
          <button className="pl-theme-toggle" type="button" onClick={toggleTheme} disabled={!canToggle} aria-label={light ? 'Включить тёмную тему' : 'Включить светлую тему'}>
            {light ? <MoonIcon className="pl-glyph h-5 w-5" /> : <SunIcon className="pl-glyph h-5 w-5" />}
          </button>
          <a className="pl-login" href="/login">Личный кабинет <ArrowRightIcon className="h-4 w-4" /></a>
        </div>
      </header>

      <section className="pl-hero">
        <div className="pl-hero-copy">
          <div className="pl-eyebrow"><span className="pl-live-dot" /> MDPN / PRIVATE NETWORK</div>
          <h1>{title.split('\n').map((line, index) => <span key={index}>{line}{index === 0 && title.includes('\n') ? <br /> : null}</span>)}</h1>
          <p className="pl-lead">{subtitle}</p>
          <div className="pl-hero-actions">
            <a className="pl-primary-button" href={tariffs.length ? '#plans' : '/login'}>Выбрать тариф <ArrowRightIcon className="h-4 w-4" /></a>
            <a className="pl-secondary-button" href="#about">Как это работает <ChevronDownIcon className="h-4 w-4" /></a>
          </div>
          <p className="pl-hero-footnote"><ShieldIcon className="pl-glyph h-4 w-4" /> Условия и стоимость доступны до оформления</p>
        </div>

        <div className="pl-glass-scene" aria-label="Схема VPN-соединения">
          <div className="pl-glass-disc pl-disc-one" />
          <div className="pl-glass-disc pl-disc-two" />
          <div className="pl-glass-panel">
            <div className="pl-panel-top"><span>MDPN / CONNECTION</span><i /></div>
            <div className="pl-panel-emblem"><ShieldIcon className="pl-glyph h-12 w-12" /></div>
            <strong>Ваше устройство</strong>
            <span className="pl-panel-arrow">····················</span>
            <div className="pl-panel-status"><i /> ЗАЩИЩЁННЫЙ КАНАЛ</div>
            <small>Трафик проходит через VPN-сервер</small>
          </div>
          <span className="pl-scene-caption">PRIVATE CONNECTION / MDPN</span>
        </div>
      </section>

      <section className="pl-about-section" id="about">
        <div className="pl-section-intro">
          <div className="pl-eyebrow">ПОНЯТНОЕ ПОДКЛЮЧЕНИЕ</div>
          <h2>Всё необходимое.<br /><em>Без лишнего.</em></h2>
          <p>Основные условия сервиса собраны здесь: как работает VPN, что входит в тариф и где управлять подпиской.</p>
        </div>
        <div className="pl-feature-grid">
          {(config?.features?.length ? config.features : features).map((feature, index) => {
            const Icon = features[index % features.length].icon;
            return (
              <article className="pl-glass-card pl-feature-card" key={`${feature.title}-${index}`}>
                <div className="pl-feature-icon"><Icon className="pl-glyph h-6 w-6" /></div>
                <span className="pl-feature-index">0{index + 1}</span>
                <h3>{feature.title}</h3>
                <p>{'description' in feature ? feature.description : feature.description}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="pl-plan-section" id="plans">
        <div className="pl-section-intro pl-plan-intro">
          <div className="pl-eyebrow">ПОДПИСКА MDPN</div>
          <h2>Выберите свой<br /><em>тариф.</em></h2>
          <p>Сравните стоимость, срок подписки и число устройств. Выбранные условия автоматически перейдут на страницу оформления.</p>
        </div>
        {configQuery.isLoading ? (
          <div className="pl-glass-card pl-state-card">Загружаем тарифы…</div>
        ) : configQuery.isError ? (
          <div className="pl-glass-card pl-state-card"><h3>Не удалось загрузить тарифы</h3><p>Обновите страницу чуть позже или войдите в личный кабинет.</p><a className="pl-plan-link" href="/login">Открыть кабинет <ArrowRightIcon className="h-4 w-4" /></a></div>
        ) : tariffs.length ? (
          <div className="pl-plan-grid">
            {tariffs.map((tariff) => {
              const periods = [...tariff.periods].sort((a, b) => a.days - b.days);
              const selected = periods.find((period) => period.days === selectedPeriods[tariff.id]) || periods[0];
              return (
                <article className={`pl-glass-card pl-plan-card ${tariff.is_highlighted ? 'pl-plan-featured' : ''}`} key={tariff.id}>
                  <div className="pl-plan-heading"><h3>{tariff.name}</h3>{tariff.is_highlighted && <span>Рекомендуем</span>}</div>
                  {tariff.description && <p className="pl-plan-description">{tariff.description}</p>}
                  <div className="pl-plan-specs">
                    <span><LockIcon className="pl-glyph h-4 w-4" /> {tariff.traffic_limit_gb > 0 ? `${tariff.traffic_limit_gb} ГБ трафика` : 'Безлимитный трафик'}</span>
                    <span><GlobeIcon className="pl-glyph h-4 w-4" /> {tariff.device_limit > 0 ? `До ${tariff.device_limit} устройств` : 'Число устройств по условиям тарифа'}</span>
                  </div>
                  {selected ? (
                    <>
                      <label className="pl-period-label" htmlFor={`pl-period-${tariff.id}`}>Срок подписки</label>
                      {periods.length > 1 ? (
                        <select className="pl-period-select" id={`pl-period-${tariff.id}`} value={selected.days} onChange={(event) => setSelectedPeriods((current) => ({ ...current, [tariff.id]: Number(event.target.value) }))}>
                          {periods.map((period) => <option key={period.days} value={period.days}>{periodLabel(period.days)}</option>)}
                        </select>
                      ) : <div className="pl-period-single">{periodLabel(selected.days)}</div>}
                      <div className="pl-plan-price">{selected.price_label}<small>за {periodLabel(selected.days)}</small></div>
                    </>
                  ) : <p className="pl-plan-unavailable">Варианты срока пока не настроены.</p>}
                  <a className="pl-plan-link" href={`/buy/${encodeURIComponent(LANDING_SLUG)}?tariff_id=${tariff.id}&period_days=${selected?.days ?? 0}`} aria-disabled={!selected}>Перейти к оформлению <ArrowRightIcon className="h-4 w-4" /></a>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="pl-glass-card pl-state-card"><h3>Тарифы пока не опубликованы</h3><p>Доступные варианты подключения появятся здесь после настройки.</p></div>
        )}
      </section>

      <section className="pl-start-section" id="start">
        <div className="pl-section-intro">
          <div className="pl-eyebrow">ТРИ ПРОСТЫХ ШАГА</div>
          <h2>От выбора<br /><em>до подключения.</em></h2>
        </div>
        <div className="pl-steps">
          <article className="pl-glass-card pl-step"><span>01</span><div><h3>Выберите тариф</h3><p>Определите срок подписки и количество устройств.</p></div></article>
          <article className="pl-glass-card pl-step"><span>02</span><div><h3>Оформите оплату</h3><p>Перейдите к оформлению и выберите доступный способ оплаты.</p></div></article>
          <article className="pl-glass-card pl-step"><span>03</span><div><h3>Получите настройки</h3><p>Откройте личный кабинет и следуйте инструкции для своего устройства.</p></div></article>
        </div>
        <a className="pl-primary-button pl-start-button" href="/login">Перейти в личный кабинет <ArrowRightIcon className="h-4 w-4" /></a>
      </section>

      <footer className="pl-footer">
        <a className="pl-brand" href="/"><span className="pl-brand-mark">m<span>.</span></span><span>mdpn</span></a>
        <div><a href="/privacy">Конфиденциальность</a><a href="/offer">Условия использования</a><a href="/login">Личный кабинет</a></div>
        <small>© {new Date().getFullYear()} MDPN</small>
      </footer>
    </main>
  );
}
