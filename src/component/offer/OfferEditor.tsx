'use client';

import {IconArrowBackUp, IconArrowLeft, IconDeviceFloppy, IconDownload, IconEye, IconTrash} from '@tabler/icons-react';
import {useRouter} from 'next/navigation';
import {useState} from 'react';
import apiFetch from '@/client/apiFetch';
import ApiClientError from '@/client/ApiClientError';
import offerPreviewValues from '@/client/offerPreviewValues';
import openPdfPreview from '@/client/openPdfPreview';
import usePdfPreview from '@/client/usePdfPreview';
import EntityForm from '@/component/entity/EntityForm';
import OfferMarkdownHelp from '@/component/offer/OfferMarkdownHelp';
import TemplatePreview from '@/component/template/TemplatePreview';
import Button from '@/component/ui/Button';
import Card from '@/component/ui/Card';
import ConfirmButton from '@/component/ui/ConfirmButton';
import Notice from '@/component/ui/Notice';
import PageHeader from '@/component/ui/PageHeader';
import entities from '@/entity/entities';
import type EntityRecord from '@/entity/EntityRecord';
import isOfferLocked from '@/entity/isOfferLocked';
import useI18n from '@/i18n/useI18n';

const FORM_ID = 'offer';
const PREVIEW = '/api/v1/offers/preview';

/**
 * Create or edit an offer. The generated PDF next to the form follows the input; on small screens
 * it opens in a new tab. An uploaded PDF replaces the generated one. Accepted and rejected offers are
 * read-only until they are reopened.
 */
export default function OfferEditor({defaults = {}, offer}: { defaults?: Record<string, unknown>; offer?: EntityRecord }) {
    const {t, td} = useI18n();
    const router = useRouter();
    const [values, setValues] = useState<Record<string, unknown>>(offer ?? defaults);
    const [error, setError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const uploaded = typeof values.fileId === 'string' && values.fileId !== '';
    const locked = offer !== undefined && isOfferLocked(offer.status);
    /** PDF shown as it is: the one of a locked offer or an uploaded one. */
    const fixedPdf = locked ? `/api/v1/offers/${offer.id}/pdf` : (uploaded ? `/api/v1/files/${String(values.fileId)}` : null);
    const input = offerPreviewValues(values);
    const preview = usePdfPreview(PREVIEW, fixedPdf !== null ? null : input);
    const singular = td('entity.offers.singular', 'Offer');

    const save = async (data: Record<string, unknown>) => {
        setSaving(true);
        setSaved(false);
        try {
            if (offer === undefined) {
                const created = await apiFetch<EntityRecord>('/api/v1/offers', {body: data, method: 'POST'});
                router.replace(`/offers/${created.id}`);
                return;
            }
            await apiFetch(`/api/v1/offers/${offer.id}`, {body: data, method: 'PATCH'});
            setSaved(true);
            router.refresh();
        }
        finally {
            setSaving(false);
        }
    };

    const reopen = async () => {
        setError(null);
        setSaved(false);
        setSaving(true);
        try {
            await apiFetch(`/api/v1/offers/${offer!.id}`, {body: {status: 'open'}, method: 'PATCH'});
            router.refresh();
        }
        catch (exception) {
            setError(exception instanceof ApiClientError ? exception.message : t('common.error'));
        }
        finally {
            setSaving(false);
        }
    };

    return (
        <>
            <PageHeader
                eyebrow={td('entity.offers.plural', 'Offers')}
                title={offer === undefined ? t('common.newEntity', {entity: singular}) : String(offer.title ?? offer.number)}
                description={offer === undefined ? t('offer.editorDescription') : `${singular} ${String(offer.number)} · ${td(`enum.offers.status.${String(offer.status)}`)}`}
                actions={(
                    <>
                        <Button href="/offers" icon={<IconArrowLeft size={18} stroke={1.75}/>}>{t('offer.back')}</Button>
                        {offer !== undefined ? (
                            <>
                                {!locked ? (
                                    <ConfirmButton
                                        variant="ghost"
                                        icon={<IconTrash size={18} stroke={1.75}/>}
                                        title={t('common.deleteTitle', {entity: singular})}
                                        message={t('common.deleteMessage')}
                                        confirmLabel={t('common.delete')}
                                        onConfirm={async () => {
                                            try {
                                                await apiFetch(`/api/v1/offers/${offer.id}`, {method: 'DELETE'});
                                                router.push('/offers');
                                            }
                                            catch (exception) {
                                                setError(exception instanceof ApiClientError ? exception.message : t('common.error'));
                                            }
                                        }}
                                    >
                                        {t('common.delete')}
                                    </ConfirmButton>
                                ) : null}
                                <a
                                    href={`/api/v1/offers/${offer.id}/pdf?download=true`}
                                    className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-line bg-surface px-4 text-[0.95rem] font-medium whitespace-nowrap transition hover:border-accent hover:text-accent"
                                >
                                    <IconDownload size={18} stroke={1.75}/>{t('invoice.download')}
                                </a>
                            </>
                        ) : null}
                        {locked
                         ? <Button loading={saving} icon={<IconArrowBackUp size={18} stroke={1.75}/>} onClick={reopen}>{t('invoice.reopen')}</Button>
                         : <Button variant="primary" type="submit" form={FORM_ID} loading={saving} icon={<IconDeviceFloppy size={18} stroke={1.75}/>}>{t('common.save')}</Button>}
                    </>
                )}
            />
            {error !== null ? <div className="mb-4"><Notice tone="error">{error}</Notice></div> : null}
            {locked ? <div className="mb-4"><Notice tone="info">{t('offer.locked')}</Notice></div> : null}
            {saved && !locked ? <div className="mb-4"><Notice tone="success">{t('offer.saved')}</Notice></div> : null}
            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,26rem)] 2xl:grid-cols-[minmax(0,1fr)_40rem]">
                <Card>
                    <div className="mb-4 flex justify-end lg:hidden">
                        <Button
                            size="sm"
                            icon={<IconEye size={16} stroke={1.75}/>}
                            onClick={() => {
                                if (fixedPdf !== null) {
                                    window.open(fixedPdf, '_blank');
                                    return;
                                }
                                openPdfPreview(PREVIEW, input).catch(() => setError(t('templates.previewError')));
                            }}
                        >
                            {t('templates.openPreview')}
                        </Button>
                    </div>
                    <fieldset disabled={locked} className="min-w-0">
                        <EntityForm
                            key={String(offer?.updatedAt ?? 'new')}
                            defaults={defaults}
                            entity="offers"
                            fields={entities.offers.fields}
                            formId={FORM_ID}
                            initial={offer}
                            onSubmit={save}
                            onValuesChange={setValues}
                        />
                    </fieldset>
                    {!locked ? <OfferMarkdownHelp/> : null}
                </Card>
                <Card title={t('invoice.preview')} className="hidden lg:sticky lg:top-8 lg:block">
                    {fixedPdf !== null
                     ? <TemplatePreview error={false} loading={false} url={fixedPdf} hint={t(locked ? 'offer.lockedPdfHint' : 'offer.uploadedHint')}/>
                     : <TemplatePreview {...preview} hint={t('offer.previewHint')}/>}
                </Card>
            </div>
        </>
    );
}
