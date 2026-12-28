'use client';

import EntityPageView from '@/component/entity/EntityPageView';
import offerSelection from '@/component/offer/offerSelection';

/**
 * Offers of all customers. With e-mail configured, several can be ticked and sent together.
 */
export default function OffersPageView({mailEnabled}: { mailEnabled: boolean }) {
    return <EntityPageView entity="offers" createHref="/offers/new" detailHref="/offers" selection={mailEnabled ? offerSelection : undefined}/>;
}
