/**
 * Offers can be sent – also repeatedly – until the customer has decided on them.
 */
export default function isOfferSendable(status: unknown): boolean {
    return status === 'open' || status === 'sent';
}
