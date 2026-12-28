'use client';

import {IconMail} from '@tabler/icons-react';
import {useState} from 'react';
import OfferSendDialog from '@/component/offer/OfferSendDialog';
import Button from '@/component/ui/Button';
import type EntityRecord from '@/entity/EntityRecord';
import useI18n from '@/i18n/useI18n';

/**
 * Opens the send dialog for the offers ticked in a list.
 */
export default function OfferSendButton({offers, onSent}: { offers: EntityRecord[]; onSent: () => Promise<void> }) {
    const {t} = useI18n();
    const [open, setOpen] = useState(false);
    return (
        <>
            <Button size="sm" variant="primary" icon={<IconMail size={16} stroke={1.75}/>} onClick={() => setOpen(true)}>{t('invoice.send')}</Button>
            {open ? <OfferSendDialog offers={offers} onClose={() => setOpen(false)} onSent={onSent}/> : null}
        </>
    );
}
