/**
 * Storage format of a position in a "lines" field: cents and hundredths, like all other amounts.
 */
export default interface StoredPosition {
    description: string;
    quantity: number;
    taxRate: number | null;
    unitPrice: number;
}
