import type EntityDefinition from '@/entity/EntityDefinition';

const CONTENT_DESCRIPTION = [
    'Body of the PDF as Markdown: headings, lists, tables, bold, italic, links. Do not repeat title, number, date or recipient. Additional syntax:',
    '- A line with only \\pagebreak starts a new page.',
    '- A line with only \\positions places the table of the lines (default: at the end).',
    '- A quote (> …) is a highlighted box.',
    '- A table with an empty header row (| | |) is printed without header, e.g. key facts in a box:',
    '> | | |',
    '> |---|---|',
    '> | **Start** | after the order is placed |',
    '- <small>…</small> is small print.',
    '- A code block "steps" draws a process as boxes with arrows, one "title | text" per line:',
    '```steps',
    '1. Draft | within a week',
    '2. Approval | by the customer',
    '```',
    '- A code block "signature" draws lines to sign on, captions separated by |:',
    '```signature',
    'Place, date | Signature',
    '```',
].join('\n');

const offers: EntityDefinition = {
    customerField: 'customerId',
    defaultSort:   {direction: 'desc', field: 'date'},
    fields:        [
        {list: true, name: 'customerId', relation: 'customers', required: true, type: 'relation'},
        {description: 'Offer number. Omit or null: the next consecutive number (setting offerNumberFormat)', list: true, max: 64, name: 'number', type: 'string'},
        {description: 'Headline of the PDF', list: true, max: 255, name: 'title', type: 'string'},
        {description: 'Smaller line below the headline of the PDF', max: 255, name: 'subtitle', type: 'string'},
        {list: true, name: 'date', required: true, type: 'date'},
        {list: true, name: 'validUntil', type: 'date'},
        {description: 'Total amount. Calculated when there are lines, otherwise required', list: true, name: 'amount', type: 'money'},
        {default: 'open', description: 'sent, accepted and rejected lock the offer and keep its PDF: afterwards only the status can be changed, open unlocks it. Sending by e-mail sets sent', list: true, name: 'status', options: ['open', 'sent', 'accepted', 'rejected'], required: true, type: 'enum'},
        {description: 'Template (letterhead, footer, colours); null = default template', name: 'templateId', relation: 'invoiceTemplates', type: 'relation'},
        {description: 'Language of the PDF; null = language of the customer', name: 'language', options: ['de', 'en'], type: 'enum'},
        {description: CONTENT_DESCRIPTION, name: 'content', rows: 22, type: 'markdown'},
        {description: 'Optional positions, printed as a table with totals below the content', name: 'lines', type: 'lines'},
        {description: 'Internal note, never printed', name: 'description', type: 'text'},
        {accept: 'application/pdf', description: 'Uploaded PDF that replaces the generated one', name: 'fileId', type: 'file'},
        {description: 'PDF as generated when the offer was sent, accepted or rejected', name: 'pdfFileId', readOnly: true, type: 'file'},
        {description: 'Last dispatch by e-mail', name: 'sentAt', readOnly: true, type: 'datetime'},
        {description: 'Recipient of the last dispatch', max: 255, name: 'sentTo', readOnly: true, type: 'email'},
    ],
    name:          'offers',
    singular:      'offer',
    table:         'offers',
    titleField:    'number',
};

export default offers;
