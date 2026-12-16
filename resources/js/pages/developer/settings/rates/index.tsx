import { router } from '@inertiajs/react';
import { Save } from 'lucide-react';
import { useState } from 'react';
import { ratesService } from '@/api-service-layer/admin/rates';
import { ApiError } from '@/api-service-layer/client';
import { errorInputCls, softInputCls } from '@/components/form/Field';
import { useToast } from '@/components/Toast';
import SettingsPrimaryLayout from '@/layouts/settings/SettingsPrimaryLayout';
import SettingsRatesLayout from '@/layouts/settings/SettingsRatesLayout';
import { cn } from '@/lib/utils';
import { PILL_PRIMARY } from '@/pages/developer/batches/ui/BatchDetailParts';
import { formatCurrency } from '@/pages/developer/reports/reportsUtils';
import type { Rate } from '@/types/modules/settings/academic/rates';

const EXAMPLE_HOURS = 120;
const FIELDS = [
    { key: 'f2f', label: 'Face-to-Face rate (per hour)', name: 'Face-to-Face' },
    { key: 'online', label: 'Online rate (per hour)', name: 'Online' },
] as const;

const validRate = (v: string) => v !== '' && Number(v) >= 0;

export default function DefaultRatesPage({ rates }: { rates: Rate }) {
    const { showToast } = useToast();
    const [draft, setDraft] = useState<Rate>(rates);
    const [saving, setSaving] = useState(false);
    const [tried, setTried] = useState(false);
    const allValid = FIELDS.every((f) => validRate(String(draft[f.key])));

    const save = async () => {
        if (!allValid) {
            setTried(true);

            return;
        }

        setSaving(true);

        try {
            await ratesService.update(draft);
            showToast('Default rates updated', 'success');
            router.reload({ only: ['rates'] });
        } catch (error) {
            showToast(error instanceof ApiError ? error.message : 'Failed to update rates', 'error');
        } finally {
            setSaving(false);
        }
    };

    return (
        <SettingsPrimaryLayout>
            <SettingsRatesLayout>
                <div className="flex flex-wrap items-start gap-4">
                    <section className="flex max-w-[480px] min-w-[300px] flex-[1_1_380px] flex-col gap-4 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm" aria-labelledby="dr-t" data-cy="rates-index-div-form">
                        <div>
                            <h2 id="dr-t" className="text-lg font-extrabold text-ink">Default hourly rates</h2>
                            <p className="mt-1 text-[13px] text-neutral-500">Base rate per training hour, inherited by trainees from their batch’s setup (Face-to-Face or Online).</p>
                        </div>
                        {FIELDS.map((f) => {
                            const bad = tried && !validRate(String(draft[f.key]));

                            return (
                                <label key={f.key} className="flex flex-col gap-1.5">
                                    <span className="text-[13px] font-bold text-ink">{f.label}</span>
                                    <input type="number" min={0} step="0.01" value={draft[f.key]} onChange={(e) => setDraft((d) => ({ ...d, [f.key]: e.target.value }))} className={cn(softInputCls, bad && errorInputCls)} data-cy={`rates-index-text-field-${f.key}`} />
                                    {bad && <span role="alert" className="text-xs font-semibold text-danger-600">Enter a rate of 0 or more.</span>}
                                </label>
                            );
                        })}
                        <div>
                            <button type="button" onClick={save} disabled={saving} className={PILL_PRIMARY} data-cy="rates-index-button-save">
                                <Save size={18} />{saving ? 'Saving…' : 'Save changes'}
                            </button>
                        </div>
                    </section>
                    {allValid && (
                        <section className="flex max-w-[400px] min-w-[260px] flex-[1_1_300px] flex-col gap-3.5 rounded-2xl border border-neutral-200 bg-brand-50 p-6" aria-label="Rate example">
                            <div className="text-[15px] font-extrabold text-ink">What this means</div>
                            <p className="text-[13px] text-neutral-500">A {EXAMPLE_HOURS}-hour training, before any hours or group discounts:</p>
                            {FIELDS.map((f) => (
                                <div key={f.key} className="flex items-center justify-between gap-3 rounded-xl bg-white px-3.5 py-3">
                                    <span className="flex flex-col"><b className="text-sm text-ink">{f.name}</b><span className="text-xs text-neutral-500">{EXAMPLE_HOURS} hrs × {formatCurrency(Number(draft[f.key]))}</span></span>
                                    <b className="text-base text-ink">{formatCurrency(EXAMPLE_HOURS * Number(draft[f.key]))}</b>
                                </div>
                            ))}
                        </section>
                    )}
                </div>
            </SettingsRatesLayout>
        </SettingsPrimaryLayout>
    );
}
