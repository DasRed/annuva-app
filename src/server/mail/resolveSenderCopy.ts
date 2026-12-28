import type TenantTable from '@/server/db/table/TenantTable';

/**
 * Address of the blind copy to the company. It follows the tenant setting unless the request
 * decides explicitly; null without company address or when the company is the recipient anyway.
 */
export default function resolveSenderCopy(tenant: Pick<TenantTable, 'email' | 'invoiceBccSender'>, to: string, requested?: boolean): string | null {
    const sendCopy = requested ?? Number(tenant.invoiceBccSender) === 1;
    return sendCopy && tenant.email !== null && tenant.email.toLowerCase() !== to.toLowerCase() ? tenant.email : null;
}
