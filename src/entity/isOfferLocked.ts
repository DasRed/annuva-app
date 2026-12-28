/**
 * Accepted and rejected offers are locked: only the status may still change.
 */
export default function isOfferLocked(status: unknown): boolean {
    return status === 'accepted' || status === 'rejected';
}
