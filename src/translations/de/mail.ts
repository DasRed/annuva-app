import type mailEn from '@/translations/en/mail';

const mail: Record<keyof typeof mailEn, string> = {
    'mail.invoice.subject':       'Rechnung {number}',
    'mail.invoice.text':          'Guten Tag,\n\nanbei erhalten Sie die Rechnung {number} über {amount}.\n\nMit freundlichen Grüßen\n{company}',
    'mail.offer.item':            '{number} über {amount}',
    'mail.offer.itemWithTitle':   '{number} „{title}“ über {amount}',
    'mail.offer.subject':         'Angebot {numbers}',
    'mail.offer.text':            'Guten Tag,\n\nanbei erhalten Sie das Angebot {offers}.\n\nBei Fragen dazu antworten Sie einfach auf diese E-Mail.\n\nMit freundlichen Grüßen\n{company}',
    'mail.offers.item':           '- {number} ({amount})',
    'mail.offers.itemWithTitle':  '- {number}: {title} ({amount})',
    'mail.offers.subject':        'Angebote {numbers}',
    'mail.offers.text':           'Guten Tag,\n\nanbei erhalten Sie die folgenden Angebote:\n\n{offers}\n\nBei Fragen dazu antworten Sie einfach auf diese E-Mail.\n\nMit freundlichen Grüßen\n{company}',
    'mail.passwordReset.subject': 'Passwort zurücksetzen',
    'mail.passwordReset.text':    'Hallo {name},\n\nüber diesen Link setzt du dein Passwort zurück (2 Stunden gültig):\n{link}\n\nWenn du das nicht angefordert hast, ignoriere diese E-Mail.',
    'mail.reminder.subject':      'Zahlungserinnerung: Rechnung {number}',
    'mail.reminder.text':         'Guten Tag,\n\nzu unserer Rechnung {number} über {amount} konnten wir noch keinen Zahlungseingang feststellen. Wir bitten um Begleichung. Sollte sich die Zahlung überschnitten haben, betrachten Sie diese Nachricht bitte als gegenstandslos.\n\nMit freundlichen Grüßen\n{company}',
};

export default mail;
