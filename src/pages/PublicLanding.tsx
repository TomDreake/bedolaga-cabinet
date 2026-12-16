import { useMemo, useState } from 'react';
import { useTheme } from '@/hooks/useTheme';
import { useQuery } from '@tanstack/react-query';
import { landingApi } from '@/api/landings';
import { ArrowRightIcon, ChevronDownIcon, GlobeIcon, LockIcon, MoonIcon, ServerIcon, ShieldIcon, SunIcon, SubscriptionIcon } from '@/components/icons';
import './public-landing.css';

const LANDING_SLUG = import.meta.env.VITE_PUBLIC_LANDING_SLUG || 'mdpn';

const features = [
  { mark: '01', title: 'Защита соединения', body: 'VPN создаёт защищённый канал между вашим устройством и VPN-сервером.' },
  { mark: '02', title: 'Доступ к нужным ресурсам', body: 'Подключайтесь к интернет-ресурсам через VPN, когда находитесь дома, в поездке или в общественной сети.' },
  { mark: '03', title: 'Подключение устройств', body: 'Количество устройств зависит от выбранного тарифа. Условия каждого тарифа указаны ниже.' },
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
  const title = config?.title?.trim() || 'Интернет.\nБез лишних границ.';
  const subtitle = config?.subtitle?.trim() || 'Спокойное и защищённое подключение для повседневных задач — без сложных настроек и лишнего шума.';
  const activeFeatures = config?.features?.length ? config.features : features.map((item) => ({ icon: item.mark, title: item.title, description: item.body }));

  return (
    <main className={`public-landing ${light ? 'pl-light' : 'pl-dark'}`}>
      <div className="pl-noise" aria-hidden="true" />
      <div className="pl-koi-field" aria-hidden="true">
        <pre className="pl-koi pl-koi-one">{`      _.-="""""=-._\n   .-"  ><(((°>    "-.\n  /   ><(((°>          \\\n  \\      ><(((°>      /\n   "-._          _.-"\n       ""------""`}</pre>
        <pre className="pl-koi pl-koi-two">{`      .-"""-._\n  ><(((*>    "-.\n       ><(((*>   \\\n  .-"             /\n  "-._       _.-"\n      ""---""`}</pre>
        <pre className="pl-koi pl-koi-three">{`   ><(((°>  ><(((°>\n       ~  ~  ~  ~`}</pre>
      </div>

      <header className="pl-header">
        <a className="pl-brand" href="/" aria-label="MDPN — главная">
          <span className="pl-brand-mark">m<span>.</span></span>
          <span>mdpn<span className="pl-brand-site"> / private network</span></span>
        </a>
        <nav className="pl-nav" aria-label="Основная навигация">
          <a href="#features">Преимущества</a>
          <a href="#plans">Тарифы</a>
          <a href="#connection">Подключение</a>
        </nav>
        <div className="pl-header-actions">
          <button className="pl-theme-toggle" type="button" onClick={toggleTheme} disabled={!canToggle} aria-label={light ? 'Включить тёмную тему' : 'Включить светлую тему'}>
            {light ? <MoonIcon className="pl-glyph h-5 w-5" /> : <SunIcon className="pl-glyph h-5 w-5" />}
          </button>
          <a className="pl-login" href="/login">Войти <ArrowRightIcon className="h-4 w-4" /></a>
        </div>
      </header>

      <section className="pl-hero">
        <div className="pl-hero-copy">
          <div className="pl-eyebrow"><span className="pl-live-dot" /> MDPN · VPN-СЕРВИС</div>
          <h1>{title.split('\n').map((line, index) => <span key={index}>{line}{index === 0 && title.includes('\n') ? <br /> : null}</span>)}</h1>
          <p className="pl-lead">{subtitle}</p>
          <div className="pl-hero-actions">
            <a className="pl-primary-button" href={tariffs.length ? '#plans' : '/login'}>Подключиться <ArrowRightIcon className="h-4 w-4" /></a>
            <a className="pl-secondary-button" href="#features">Изучить возможности <ChevronDownIcon className="h-4 w-4" /></a>
          </div>
        </div>
        <div className="pl-hero-art" aria-label="Абстрактная схема защищённого соединения">
          <div className="pl-glass-device"><ShieldIcon className="pl-glyph h-10 w-10" /><strong>MDPN</strong><span>Защищённое VPN-подключение</span></div>
          <div className="pl-glass-orbit pl-glass-orbit-a" /><div className="pl-glass-orbit pl-glass-orbit-b" />
        </div>
        
      </section>

      <section className="pl-facts-strip" aria-label="Как устроен сервис">
        <div><strong>VPN</strong><span>защищённое соединение</span></div><div><strong>Тарифы</strong><span>стоимость и сроки до покупки</span></div><div><strong>Кабинет</strong><span>управление доступом и подпиской</span></div>
      </section>

      <section className="pl-section" id="features">
        <div className="pl-section-heading">
          <div><div className="pl-eyebrow">ВОЗМОЖНОСТИ СЕРВИСА</div><h2>Для чего нужен<br /><em>MDPN.</em></h2></div>
          <p>Всё важное для комфортного подключения — в понятном и аккуратном интерфейсе.</p>
        </div>
        <div className="pl-feature-grid">
          {activeFeatures.map((feature, index) => (
            <article className="pl-glass-card pl-feature-card" key={`${feature.title}-${index}`}>
              <div className="pl-card-top"><span>{String(index + 1).padStart(2, '0')} / FEATURE</span>{[<GlobeIcon key="globe" className="pl-glyph h-6 w-6" />, <LockIcon key="lock" className="pl-glyph h-6 w-6" />, <ServerIcon key="server" className="pl-glyph h-6 w-6" />][index % 3]}</div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
              <div className="pl-card-line" />
            </article>
          ))}
        </div>
      </section>

      <section className="pl-plan-section" id="plans">
        <div className="pl-section-heading">
          <div><div className="pl-eyebrow">ТАРИФЫ И СТОИМОСТЬ</div><h2>Выберите<br /><em>подходящий тариф.</em></h2></div>
          <p>Сравните срок подписки, стоимость и число устройств. Выбранные условия будут переданы на страницу покупки.</p>
        </div>
        {configQuery.isLoading ? (
          <div className="pl-loading">ЗАГРУЖАЕМ ДОСТУПНЫЕ ТАРИФЫ <span>···</span></div>
        ) : tariffs.length ? (
          <div className="pl-plan-grid">
            {tariffs.map((tariff, index) => (
              <article className={`pl-glass-card pl-plan-card ${tariff.is_highlighted ? 'pl-plan-featured' : ''}`} key={tariff.id}>
                <div className="pl-card-top"><span>PLAN / {String(index + 1).padStart(2, '0')}</span>{tariff.is_highlighted && <b className="pl-plan-badge">POPULAR</b>}</div>
                <h3>{tariff.name}</h3>
                <p>{tariff.description || (tariff.device_limit > 0 ? `До ${tariff.device_limit} устройств` : 'Доступ к VPN')}</p>
                {tariff.periods.length > 0 && (() => {
                const selected = tariff.periods.find((period) => period.days === selectedPeriods[tariff.id])
                  || [...tariff.periods].sort((a, b) => a.days - b.days)[0];
                return (
                  <>
                    <label className="pl-period-label" htmlFor={`pl-period-${tariff.id}`}>Период подписки</label>
                    {tariff.periods.length > 1 ? (
                      <select
                        className="pl-period-select"
                        id={`pl-period-${tariff.id}`}
                        value={selected.days}
                        onChange={(event) => setSelectedPeriods((current) => ({ ...current, [tariff.id]: Number(event.target.value) }))}
                      >
                        {[...tariff.periods].sort((a, b) => a.days - b.days).map((period) => (
                          <option key={period.days} value={period.days}>{periodLabel(period.days)}</option>
                        ))}
                      </select>
                    ) : (
                      <div className="pl-period-single">{periodLabel(selected.days)}</div>
                    )}
                    <div className="pl-plan-price">{selected.price_label}<small>за {periodLabel(selected.days)}</small></div>
                  </>
                );
              })()}
              {tariff.periods.length === 0 && <div className="pl-plan-price">Подробнее</div>}
                <div className="pl-plan-meta"><span>{tariff.traffic_limit_gb > 0 ? `${tariff.traffic_limit_gb} GB трафика` : 'Безлимит'}</span><span>{tariff.device_limit > 0 ? `${tariff.device_limit} устройства` : 'Устройства по условиям тарифа'}</span></div>
                <a
                  className="pl-plan-link"
                  href={`/buy/${encodeURIComponent(LANDING_SLUG)}?tariff_id=${tariff.id}&period_days=${selectedPeriods[tariff.id] ?? [...tariff.periods].sort((a, b) => a.days - b.days)[0]?.days ?? 0}`}
                >Выбрать тариф <ArrowRightIcon className="h-4 w-4" /></a>
              </article>
            ))}
          </div>
        ) : (
          <div className="pl-glass-card pl-plans-empty">
            <SubscriptionIcon className="pl-glyph h-7 w-7" /><div><h3>Тарифы скоро появятся здесь</h3><p>Пока можно войти в кабинет и посмотреть доступные варианты подключения.</p></div><a className="pl-plan-link" href="/login">Открыть кабинет ↗</a>
          </div>
        )}
      </section>

      <section className="pl-connect-section" id="connection">
        <div className="pl-section-heading">
          <div><div className="pl-eyebrow">КАК ПОДКЛЮЧИТЬСЯ</div><h2>Три шага<br /><em>до подключения.</em></h2></div>
          <p>Покупка и управление подпиской проходят через личный кабинет.</p>
        </div>
        <div className="pl-steps-grid">
          <article className="pl-glass-card pl-step-card"><span>01</span><h3>Выберите тариф</h3><p>Укажите подходящий срок подписки и проверьте число доступных устройств.</p></article>
          <article className="pl-glass-card pl-step-card"><span>02</span><h3>Оформите доступ</h3><p>Перейдите к покупке и выберите доступный способ оплаты.</p></article>
          <article className="pl-glass-card pl-step-card"><span>03</span><h3>Настройте устройство</h3><p>Откройте личный кабинет, чтобы получить данные и инструкции для подключения.</p></article>
        </div>
        <a className="pl-primary-button pl-connect-login" href="/login">Открыть личный кабинет <ArrowRightIcon className="h-4 w-4" /></a>
      </section>

      <footer className="pl-footer">
        <a className="pl-brand" href="/"><span className="pl-brand-mark">m<span>.</span></span><span>mdpn</span></a>
        
        <div><a href="/privacy">Политика конфиденциальности</a><a href="/offer">Условия</a><a href="/login">Кабинет</a></div>
        <small>© {new Date().getFullYear()} MDPN</small>
      </footer>
    </main>
  );
}
