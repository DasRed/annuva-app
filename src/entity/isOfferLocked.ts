/**
 * Offers that were sent, accepted or rejected are locked: only the status may still change.
 */
export default function isOfferLocked(status: unknown): boolean {
    return status === 'sent' || status === 'accepted' || status === 'rejected';
}
