const mail = {
    'mail.invoice.subject':       'Invoice {number}',
    'mail.invoice.text':          'Hello,\n\nplease find attached invoice {number} ({amount}).\n\nKind regards\n{company}',
    'mail.passwordReset.subject': 'Reset your password',
    'mail.passwordReset.text':    'Hello {name},\n\nuse this link to reset your password (valid for 2 hours):\n{link}\n\nIf you did not request this, ignore this e-mail.',
    'mail.reminder.subject':      'Payment reminder: invoice {number}',
    'mail.reminder.text':         'Hello,\n\nwe have not yet received payment for invoice {number} ({amount}). Please settle the amount at your earliest convenience. If you have already paid, please disregard this message.\n\nKind regards\n{company}',
};

export default mail;
