import {z} from 'zod';

/**
 * Input for sending one or more offers of a customer in one e-mail.
 */
const offerSendSchema = z.object({
    bcc:     z.boolean().optional().describe('Blind copy to the company e-mail from the settings. Omitted: setting invoiceBccSender.'),
    ids:     z.array(z.uuid()).min(1).max(20).describe('Offers to send together, all of the same customer and neither accepted nor rejected'),
    message: z.string().max(10_000).optional().describe('Text of the e-mail. Omitted: standard text for one or several offers in the language of the first offer'),
    to:      z.email().optional().describe('Recipient. Omitted: billing e-mail of the customer, otherwise the e-mail of the customer'),
}).strict();

export default offerSendSchema;
