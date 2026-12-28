'use client';

import {IconPlus, IconTrash} from '@tabler/icons-react';
import {useEffect, useState} from 'react';
import apiFetch from '@/client/apiFetch';
import Button from '@/component/ui/Button';
import FormField from '@/component/ui/FormField';
import inputClass from '@/component/ui/inputClass';
import useI18n from '@/i18n/useI18n';

type Line = Record<'description' | 'quantity' | 'taxRate' | 'unitPrice', string>;
type Tax = { rate: string; regular: boolean };

const number = (value: string | undefined) => Number((value ?? '').replace(',', '.')) || 0;

/**
 * Editor of a "lines" field: positions with quantity, price and – with regular VAT – tax rate. The
 * total is only a preview, the server calculates the binding amount. The value is JSON text.
 */
export default function LinesInput({id, invalid, onChange, value}: { id: string; invalid?: boolean; onChange: (value: string) => void; value: string }) {
    const {money, t} = useI18n();
    const [tax, setTax] = useState<Tax>({rate: '', regular: false});
    const lines = value === '' ? [] : JSON.parse(value) as Line[];
    const change = (next: Line[]) => onChange(next.length === 0 ? '' : JSON.stringify(next));
    const net = (line: Line) => Math.round((line.quantity.trim() === '' ? 1 : number(line.quantity)) * number(line.unitPrice) * 100);
    const total = lines.reduce((sum, line) => sum + net(line) + (tax.regular ? Math.round(net(line) * number(line.taxRate === '' ? tax.rate : line.taxRate) / 100) : 0), 0);

    useEffect(() => {
        apiFetch<{ defaultVatRate: number; vatMode: string }>('/api/v1/settings')
            .then((settings) => setTax({rate: String(settings.defaultVatRate), regular: settings.vatMode === 'regular'}))
            .catch(() => undefined);
    }, []);

    return (
        <div className="flex flex-col gap-3">
            {lines.map((line, index) => {
                const input = (name: keyof Line, label: string, className: string, numeric = true) => (
                    <FormField label={label} htmlFor={`${id}-${index}-${name}`} className={className}>
                        <input
                            id={`${id}-${index}-${name}`}
                            type={numeric ? 'number' : 'text'}
                            step={numeric ? '0.01' : undefined}
                            maxLength={numeric ? undefined : 1000}
                            placeholder={name === 'taxRate' ? tax.rate : undefined}
                            className={`${inputClass} ${numeric ? 'text-right tabular' : ''}`}
                            aria-invalid={invalid && name === 'description' && line.description.trim() === ''}
                            value={line[name] ?? ''}
                            onChange={(event) => change(lines.map((candidate, position) => (position === index ? {...candidate, [name]: event.target.value} : candidate)))}
                        />
                    </FormField>
                );
                return (
                    <div key={index} className="grid grid-cols-6 items-end gap-3 rounded-lg border border-line bg-surface-2/40 p-3">
                        {input('description', t('pdf.description'), 'col-span-6', false)}
                        {input('quantity', t('pdf.quantity'), 'col-span-3 sm:col-span-1')}
                        {input('unitPrice', t('pdf.unitPrice'), 'col-span-3 sm:col-span-2')}
                        {tax.regular ? input('taxRate', t('invoice.taxRate'), 'col-span-3 sm:col-span-1') : null}
                        <div className={`flex items-center justify-end gap-2 ${tax.regular ? 'col-span-3 sm:col-span-2' : 'col-span-6 sm:col-span-3'}`}>
                            <span className="py-2 font-semibold tabular">{money(net(line))}</span>
                            <Button variant="ghost" size="sm" icon={<IconTrash size={16} stroke={1.75}/>} aria-label={t('common.remove')} onClick={() => change(lines.filter((_, position) => position !== index))}/>
                        </div>
                    </div>
                );
            })}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <Button id={id} size="sm" icon={<IconPlus size={16} stroke={1.75}/>} onClick={() => change([...lines, {description: '', quantity: '1', taxRate: '', unitPrice: ''}])}>{t('invoice.addLine')}</Button>
                {lines.length > 0 ? <span className="text-sm font-semibold tabular">{t('pdf.total')}: {money(total)}</span> : null}
            </div>
        </div>
    );
}
