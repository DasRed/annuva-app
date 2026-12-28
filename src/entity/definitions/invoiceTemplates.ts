import DEFAULT_COLORS from '@/document/DEFAULT_COLORS';
import type EntityDefinition from '@/entity/EntityDefinition';

const invoiceTemplates: EntityDefinition = {
    adminOnly:   true,
    defaultSort: {direction: 'asc', field: 'name'},
    fields:      [
        {list: true, max: 255, name: 'name', required: true, type: 'string'},
        {default: false, list: true, name: 'isDefault', type: 'boolean'},
        {accept: 'image/*', name: 'logoFileId', type: 'file'},
        {max: 255, name: 'senderLine', type: 'string'},
        {name: 'introText', type: 'text'},
        {name: 'closingText', type: 'text'},
        {accept: 'image/*', name: 'signatureFileId', type: 'file'},
        {max: 255, name: 'signatureName', type: 'string'},
        {name: 'footerLeft', type: 'text'},
        {name: 'footerCenter', type: 'text'},
        {name: 'footerRight', type: 'text'},
        {default: 14, name: 'paymentTermDays', required: true, type: 'integer'},
        {default: DEFAULT_COLORS.accentColor, description: 'Titles, headings, highlighted boxes and the company name without logo', group: 'colors', name: 'accentColor', type: 'color'},
        {default: DEFAULT_COLORS.textColor, description: 'Text colour', group: 'colors', name: 'textColor', type: 'color'},
        {default: DEFAULT_COLORS.mutedColor, description: 'Sender line, labels and small print', group: 'colors', name: 'mutedColor', type: 'color'},
        {default: DEFAULT_COLORS.lineColor, description: 'Lines between table rows and above the footer', group: 'colors', name: 'lineColor', type: 'color'},
        {description: 'Background of table headers; null = none on invoices, the accent colour on offers', group: 'colors', name: 'tableHeaderColor', type: 'color'},
    ],
    name:        'invoiceTemplates',
    singular:    'invoice_template',
    table:       'invoiceTemplates',
    titleField:  'name',
};

export default invoiceTemplates;
