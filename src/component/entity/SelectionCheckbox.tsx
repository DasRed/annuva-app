'use client';

import useI18n from '@/i18n/useI18n';
import type TranslationKey from '@/i18n/TranslationKey';

/**
 * Checkbox to tick a record in a list. A blocked one is disabled and says why as tooltip.
 */
export default function SelectionCheckbox({blockedReason, checked, name, onToggle}: {
    blockedReason: TranslationKey | null;
    checked: boolean;
    name: string;
    onToggle: () => void;
}) {
    const {t} = useI18n();
    const disabled = blockedReason !== null && !checked;
    return (
        <label className={`inline-flex p-1 ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`} title={disabled ? t(blockedReason) : undefined}>
            <input
                type="checkbox"
                className="size-4 accent-accent disabled:opacity-40"
                aria-label={`${t('common.select')}: ${name}`}
                checked={checked}
                disabled={disabled}
                onChange={onToggle}
            />
        </label>
    );
}
