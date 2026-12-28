'use client';

import {use, useMemo} from 'react';
import createI18n from '@/i18n/createI18n';
import I18nContext from '@/i18n/I18nContext';

/**
 * The helpers stay the same between renders, so they can be used as dependency of effects and
 * callbacks without triggering them again.
 */
export default function useI18n() {
    const value = use(I18nContext);
    return useMemo(() => createI18n(value), [value]);
}
