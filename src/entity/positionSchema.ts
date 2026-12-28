import {z} from 'zod';

/**
 * One position of a "lines" field. Amounts are decimals; they are stored in cents (see
 * `toDbValue`).
 */
const positionSchema = z.object({
    description: z.string().trim().min(1).max(1000),
    quantity:    z.number().positive().multipleOf(0.01).default(1),
    taxRate:     z.number().min(0).max(100).multipleOf(0.01).nullable().optional().describe('VAT rate in percent; empty = default rate from the settings'),
    unitPrice:   z.number().multipleOf(0.01).min(-100_000_000).max(100_000_000),
}).strict();

export default positionSchema;
