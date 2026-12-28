const mail = {
    'mail.invoice.subject':       'Invoice {number}',
    'mail.invoice.text':          'Hello,\n\nplease find attached invoice {number} ({amount}).\n\nKind regards\n{company}',
    'mail.offer.item':            '{number} ({amount})',
    'mail.offer.itemWithTitle':   '{number} “{title}” ({amount})',
    'mail.offer.subject':         'Offer {numbers}',
    'mail.offer.text':            'Hello,\n\nplease find attached offer {offers}.\n\nIf you have any questions, simply reply to this e-mail.\n\nKind regards\n{company}',
    'mail.offers.item':           '- {number} ({amount})',
    'mail.offers.itemWithTitle':  '- {number}: {title} ({amount})',
    'mail.offers.subject':        'Offers {numbers}',
    'mail.offers.text':           'Hello,\n\nplease find attached the following offers:\n\n{offers}\n\nIf you have any questions, simply reply to this e-mail.\n\nKind regards\n{company}',
    'mail.passwordReset.subject': 'Reset your password',
    'mail.passwordReset.text':    'Hello {name},\n\nuse this link to reset your password (valid for 2 hours):\n{link}\n\nIf you did not request this, ignore this e-mail.',
    'mail.reminder.subject':      'Payment reminder: invoice {number}',
    'mail.reminder.text':         'Hello,\n\nwe have not yet received payment for invoice {number} ({amount}). Please settle the amount at your earliest convenience. If you have already paid, please disregard this message.\n\nKind regards\n{company}',
};

export default mail;
