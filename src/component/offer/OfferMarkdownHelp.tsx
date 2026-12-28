'use client';

import useI18n from '@/i18n/useI18n';

/**
 * Collapsible overview of the Markdown syntax for the text of an offer.
 */
export default function OfferMarkdownHelp() {
    const {t} = useI18n();
    const rows: [string, string][] = [
        [t('offer.help.heading'), '## 1. …\n### …'],
        [t('offer.help.text'), '**…**  *…*  [Text](https://…)'],
        [t('offer.help.list'), '- …\n1. …'],
        [t('offer.help.table'), `| ${t('pdf.position')} | ${t('pdf.amount')} |\n|---|--:|\n| … | 100,00 € |`],
        [t('offer.help.box'), '> | | |\n> |---|---|\n> | **…** | … |'],
        [t('offer.help.small'), '<small>…</small>'],
        [t('offer.help.pagebreak'), '\\pagebreak'],
        [t('offer.help.positions'), '\\positions'],
        [t('offer.help.steps'), '```steps\n1. … | …\n2. … | …\n```'],
        [t('offer.help.signature'), `\`\`\`signature\n${t('offer.help.signatureSample')}\n\`\`\``],
    ];
    return (
        <details className="mt-4 rounded-lg border border-line px-3 py-2 text-sm">
            <summary className="cursor-pointer font-semibold text-text-soft">{t('offer.help.title')}</summary>
            <dl className="mt-3 grid gap-x-4 gap-y-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
                {rows.map(([label, sample]) => (
                    <div key={label} className="contents">
                        <dt className="text-text-muted">{label}</dt>
                        <dd><pre className="overflow-x-auto rounded bg-surface-2 px-2 py-1 text-xs">{sample}</pre></dd>
                    </div>
                ))}
            </dl>
        </details>
    );
}
