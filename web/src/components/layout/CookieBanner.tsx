import { useEffect, useState } from 'react';
import { getChoice, saveChoice, startAnalytics } from '../../features/cookies/consent';
import styles from './CookieBanner.module.css';

export function CookieBanner() {
  const [visible, show] = useState(false);
  const [expanded, expand] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    const open = () => { expand(false); show(true); };
    const sync = () => {
      if (getChoice() === 'yes') startAnalytics();
      else if (window.ym) location.reload();
      if (!getChoice()) open();
    };
    sync();
    window.addEventListener('party:privacy', open);
    window.addEventListener('focus', sync);
    window.addEventListener('pageshow', sync);
    return () => {
      window.removeEventListener('party:privacy', open);
      window.removeEventListener('focus', sync);
      window.removeEventListener('pageshow', sync);
    };
  }, []);

  if (!visible) return null;
  function choose(value: 'yes' | 'no') {
    if (!saveChoice(value)) { setError(true); return; }
    setError(false);
    show(false);
  }
  return (
    <div className={styles.wrapper}>
      <section className={styles.banner} role="dialog" aria-label="Использование cookies">
        <div className={styles.copyBlock}>
          <strong>Разрешить аналитику?</strong>
          <p className={styles.copy}>
            Яндекс Метрика и cookie помогают понять, откуда приходят посетители. Оставить заявку можно и без аналитики.
          </p>
          {expanded && <p className={styles.copy}>
            При согласии ИП Гладышев А. А. и ООО «Яндекс» обрабатывают данные о визитах, устройстве и источниках переходов.
            Источник и история визитов могут передаваться с заявкой сотрудникам через VK. Выбор сохраняется на год.
            Изменить его можно внизу страницы в разделе «Настройки cookie». Подробнее в{' '}
            <a className={styles.link} href="/privacy/">политике конфиденциальности</a> и{' '}
            <a className={styles.link} href="/cookies/">политике использования cookie</a>.
          </p>}
          <button type="button" className={styles.detailsButton} aria-expanded={expanded} onClick={() => expand(!expanded)}>
            {expanded ? 'Скрыть' : 'Подробнее'}
          </button>
          {error && <p role="status">Браузер не сохранил выбор. Аналитика не включена.</p>}
        </div>
        <div className={styles.actions}>
          <button type="button" className={styles.acceptButton} onClick={() => choose('yes')}>Разрешить</button>
          <button type="button" className={styles.acceptButton} onClick={() => choose('no')}>Отклонить</button>
        </div>
      </section>
    </div>
  );
}
