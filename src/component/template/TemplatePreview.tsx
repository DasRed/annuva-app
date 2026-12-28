'use client';

import {IconLoader2} from '@tabler/icons-react';
import Notice from '@/component/ui/Notice';
import useI18n from '@/i18n/useI18n';

/**
 * A4 preview of a document as rendered PDF. A small spinner shows while a newer preview is
 * being rendered; the previous one stays visible meanwhile. A wide preview is limited to the
 * height of the window and scrolls inside. The limit changes while the preview is small, otherwise
 * it would first grow beyond the final height.
 */
export default function TemplatePreview({error, hint, loading, url, wide = false}: { error: boolean; hint: string; loading: boolean; url: string | null; wide?: boolean }) {
    const {t} = useI18n();
    return (
        <div className="flex flex-col gap-2">
            <div className={`relative aspect-[1/1.4142] min-h-[28rem] w-full overflow-hidden rounded-lg border border-line bg-white shadow-card transition-[max-height] duration-150 ${wide ? 'max-h-[calc(100vh-11rem)]' : 'max-h-[60rem] delay-250'}`}>
                {url !== null ? (
                    // oxlint-disable-next-line react/iframe-missing-sandbox -- the browser PDF viewer does not work in a sandbox
                    <iframe title={t('templates.preview')} src={`${url}#toolbar=0&navpanes=0&view=FitH`} className="absolute inset-0 size-full"/>
                ) : (
                    <div className="skeleton absolute inset-4"/>
                )}
                {loading ? (
                    <span className="animate-fade absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-1 text-xs text-text-muted shadow-card">
                        <IconLoader2 size={14} stroke={2} className="animate-spin motion-reduce:animate-none"/>{t('templates.rendering')}
                    </span>
                ) : null}
            </div>
            {error ? <Notice tone="error">{t('templates.previewError')}</Notice> : <p className="text-xs text-text-muted">{hint}</p>}
        </div>
    );
}
