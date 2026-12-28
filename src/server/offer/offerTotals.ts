import type StoredPosition from '@/entity/StoredPosition';
import type TenantTable from '@/server/db/table/TenantTable';
import calculateTotals from '@/server/invoice/calculateTotals';
import type InvoiceSnapshot from '@/server/invoice/InvoiceSnapshot';

/**
 * Positions of an offer with their net amounts and the totals. Positions without tax rate use the
 * default rate of the tenant.
 */
export default function offerTotals(positions: readonly StoredPosition[], tenant: Pick<TenantTable, 'defaultVatRate' | 'vatMode'>): Pick<InvoiceSnapshot, 'gross' | 'lines' | 'net' | 'tax'> {
    const lines = positions.map((position) => ({...position, taxRate: tenant.vatMode === 'regular' ? (position.taxRate ?? tenant.defaultVatRate) : 0}));
    const totals = calculateTotals(lines, tenant.vatMode);
    return {
        gross: totals.gross,
        lines: lines.map((line, index) => ({...line, net: totals.lines[index].net})),
        net:   totals.net,
        tax:   totals.tax,
    };
}
