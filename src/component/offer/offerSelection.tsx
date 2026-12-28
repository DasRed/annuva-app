import type EntitySelection from '@/component/entity/EntitySelection';
import OfferSendButton from '@/component/offer/OfferSendButton';
import isOfferSendable from '@/entity/isOfferSendable';

/**
 * Selecting offers in a list to send them in one e-mail: only of one customer and only as long as
 * the customer has not decided on them.
 */
const offerSelection: EntitySelection = {
    actions: (offers, done) => <OfferSendButton offers={offers} onSent={done}/>,

    blockedReason(offer, selected) {
        if (!isOfferSendable(offer.status)) {
            return 'offer.select.decided';
        }
        return selected.length > 0 && selected[0].customerId !== offer.customerId ? 'offer.select.otherCustomer' : null;
    },
};

export default offerSelection;
