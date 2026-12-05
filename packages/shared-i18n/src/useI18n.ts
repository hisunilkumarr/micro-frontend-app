import { useState, useEffect, useCallback } from 'react';
import { on } from '@mfe/shared-events';
import { t, getLocale, setLocale, type Locale } from './i18n';
import type { TranslationKey } from './locales/en';

export function useI18n() {
  const [locale, _setLocale] = useState<Locale>(getLocale());

  useEffect(() => {
    return on('locale:changed', (event) => {
      setLocale(event.detail.locale as Locale);
      _setLocale(event.detail.locale as Locale);
    });
  }, []);

  const translate = useCallback(
    (key: TranslationKey, params?: Record<string, string>) => t(key, params),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [locale],
  );

  return { t: translate, locale };
}
