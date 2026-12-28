'use client';

import {useEffect, useState} from 'react';
import apiFetch from '@/client/apiFetch';
import ApiClientError from '@/client/ApiClientError';
import Button from '@/component/ui/Button';
import Dialog from '@/component/ui/Dialog';
import FormField from '@/component/ui/FormField';
import inputClass from '@/component/ui/inputClass';
import Notice from '@/component/ui/Notice';
import type EntityRecord from '@/entity/EntityRecord';
import isOfferSendable from '@/entity/isOfferSendable';
import type ListResult from '@/entity/ListResult';
import useI18n from '@/i18n/useI18n';

/**
 * Sends one or more offers of a customer in one e-mail. Starts with the given offers; the other
 * sendable offers of the customer can be added. The standard text follows the selection until it is
 * edited.
 */
export default function OfferSendDialog({offers, onClose, onSent}: {
    /** Preselected offers, all of the same customer. */
    offers: EntityRecord[];
    onClose: () => void;
    onSent: () => Promise<void> | void;
}) {
    const {date, money, t, td} = useI18n();
    const customerId = String(offers[0].customerId);
    const [available, setAvailable] = useState<EntityRecord[]>(offers);
    const [selected, setSelected] = useState<readonly string[]>(() => offers.map(({id}) => id));
    const [defaults, setDefaults] = useState<{ recipient: string | null; replyTo: string | null; subject: string; text: string } | null>(null);
    /** Null until the setting is loaded; the server applies it then. */
    const [senderCopy, setSenderCopy] = useState<boolean | null>(null);
    const [to, setTo] = useState('');
    /** Null as long as the standard text is used. */
    const [message, setMessage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [sending, setSending] = useState(false);
    /** In the order of the list, also for the attachments and the text. */
    const ids = available.filter(({id}) => selected.includes(id)).map(({id}) => id).join(',');

    useEffect(() => {
        let active = true;
        const fail = (exception: unknown) => {
            if (active) {
                setError(exception instanceof ApiClientError ? exception.message : t('common.error'));
            }
        };
        apiFetch<ListResult>(`/api/v1/offers?${new URLSearchParams({customerId, limit: '1000', order: 'asc', sort: 'number'}).toString()}`)
            .then(({items}) => {
                if (active) {
                    setAvailable(items.filter(({status}) => isOfferSendable(status)));
                }
            })
            .catch(fail);
        apiFetch<{ invoiceBccSender: boolean }>('/api/v1/settings')
            .then(({invoiceBccSender}) => {
                if (active) {
                    setSenderCopy(invoiceBccSender);
                }
            })
            .catch(fail);
        return () => {
            active = false;
        };
    }, [customerId, t]);

    useEffect(() => {
        if (ids === '') {
            return undefined;
        }
        let active = true;
        apiFetch<NonNullable<typeof defaults>>('/api/v1/offers/mail-defaults', {body: {ids: ids.split(',')}})
            .then((result) => {
                if (active) {
                    setDefaults(result);
                    setError(null);
                }
            })
            .catch((exception: unknown) => {
                if (active) {
                    setError(exception instanceof ApiClientError ? exception.message : t('common.error'));
                }
            });
        return () => {
            active = false;
        };
    }, [ids, t]);

    const send = async () => {
        setSending(true);
        setError(null);
        try {
            await apiFetch('/api/v1/offers/send', {
                body: {
                    bcc:     senderCopy ?? undefined,
                    ids:     ids.split(','),
                    message: message === null || message.trim() === '' ? undefined : message,
                    to:      to.trim() === '' ? undefined : to.trim(),
                },
            });
            await onSent();
        }
        catch (exception) {
            setError(exception instanceof ApiClientError ? exception.message : t('common.error'));
        }
        finally {
            setSending(false);
        }
    };

    const companyMissing = defaults !== null && defaults.replyTo === null;

    return (
        <Dialog
            open
            onClose={onClose}
            title={t('invoice.send')}
            footer={(
                <>
                    <Button variant="ghost" onClick={onClose}>{t('common.cancel')}</Button>
                    <Button variant="primary" loading={sending} disabled={sending || ids === '' || defaults === null || companyMissing} onClick={send}>{t('invoice.send')}</Button>
                </>
            )}
        >
            <div className="flex flex-col gap-4">
                {error !== null ? <Notice tone="error">{error}</Notice> : null}
                {companyMissing ? <Notice tone="warning">{t('offer.mail.companyMissing')}</Notice> : null}
                <fieldset className="flex flex-col gap-1.5">
                    <legend className="mb-1.5 text-sm font-semibold text-text-soft">{t('offer.mail.offers')}</legend>
                    <ul className="max-h-56 overflow-y-auto rounded-lg border border-line">
                        {available.map((offer) => (
                            <li key={offer.id} className="border-b border-line/60 last:border-b-0">
                                <label className="flex cursor-pointer items-start gap-3 px-3 py-2 text-sm transition hover:bg-surface-2/60">
                                    <input
                                        type="checkbox"
                                        className="mt-0.5 size-4 shrink-0 accent-accent"
                                        checked={selected.includes(offer.id)}
                                        onChange={(event) => setSelected(event.target.checked ? [...selected, offer.id] : selected.filter((id) => id !== offer.id))}
                                    />
                                    <span className="min-w-0 flex-1">
                                        <span className="block font-medium">{String(offer.number)}{offer.title !== null ? ` · ${String(offer.title)}` : ''}</span>
                                        <span className="block text-xs text-text-muted">{date(offer.date as string)} · {td(`enum.offers.status.${String(offer.status)}`)}</span>
                                    </span>
                                    <span className="tabular whitespace-nowrap">{money(Math.round(Number(offer.amount) * 100))}</span>
                                </label>
                            </li>
                        ))}
                    </ul>
                    <p className="text-xs text-text-muted">{t('offer.mail.offersHint')}</p>
                </fieldset>
                <FormField label={t('invoice.mailTo')} htmlFor="offer-mail-to" hint={t('offer.mail.toHint')}>
                    <input id="offer-mail-to" type="email" className={inputClass} placeholder={defaults?.recipient ?? undefined} value={to} onChange={(event) => setTo(event.target.value)}/>
                </FormField>
                <FormField
                    label={t('invoice.message')}
                    htmlFor="offer-message"
                    hint={t('offer.mail.messageHint')}
                    status={message !== null ? <button type="button" className="text-xs text-accent hover:underline" onClick={() => setMessage(null)}>{t('offer.mail.resetMessage')}</button> : undefined}
                >
                    {defaults !== null ? <p className="text-sm text-text-soft">{t('offer.mail.subject', {subject: defaults.subject})}</p> : null}
                    <textarea id="offer-message" rows={10} className={inputClass} value={message ?? defaults?.text ?? ''} onChange={(event) => setMessage(event.target.value)}/>
                </FormField>
                {defaults !== null && defaults.replyTo !== null ? (
                    <>
                        <label className="flex cursor-pointer items-center gap-2 text-sm">
                            <input type="checkbox" className="size-4 accent-accent" checked={senderCopy ?? false} onChange={(event) => setSenderCopy(event.target.checked)}/>
                            {t('invoice.bcc', {address: defaults.replyTo})}
                        </label>
                        <p className="text-xs text-text-muted">{t('offer.mail.note', {address: defaults.replyTo})}</p>
                    </>
                ) : null}
            </div>
        </Dialog>
    );
}
