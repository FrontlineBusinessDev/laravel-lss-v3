import { cn } from '@/lib/utils';
import type { TemplateFormState } from './templateForm';
import { CUSTOM_THEME, DESIGN_GROUPS, THEMES } from './templateOptions';

const PILL_ON = 'border-brand-500 bg-brand-500 text-white';
const PILL_OFF = 'border-neutral-200 bg-white text-neutral-600 hover:bg-brand-50';

export function Choice({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className={cn('h-10 rounded-pill border px-3 text-xs font-bold', on ? PILL_ON : PILL_OFF)}>
      {label}
    </button>
  );
}

interface Props {
  form: TemplateFormState;
  patch: (p: Partial<TemplateFormState>) => void;
}

/** Colour theme swatches (plus custom colours) and the design option groups from the certificate design. */
export function DesignPicker({ form, patch }: Props) {
  const custom = form.themeId === CUSTOM_THEME;
  const themeLabel = THEMES.find((t) => t.id === form.themeId)?.label ?? 'Custom colors';

  return (
    <>
      <div>
        <div className="text-[13px] font-bold text-ink">Color theme</div>
        <div className="mb-2 text-xs text-neutral-500">{themeLabel}</div>
        <div className="flex flex-wrap gap-2">
          {THEMES.map((t) => (
            <button
              key={t.id} type="button" aria-label={t.label} title={t.label} aria-pressed={form.themeId === t.id}
              onClick={() => patch({ themeId: t.id, main: t.main, accent: t.accent })}
              className={cn('size-11 rounded-full border-[3px]', form.themeId === t.id ? 'border-ink' : 'border-white shadow-card')}
              style={{ background: `linear-gradient(135deg, ${t.main} 50%, ${t.accent} 50%)` }}
            />
          ))}
          <button
            type="button" aria-label="Custom colors" title="Custom colors" aria-pressed={custom} onClick={() => patch({ themeId: CUSTOM_THEME })}
            className={cn('size-11 rounded-full border-[3px]', custom ? 'border-ink' : 'border-white shadow-card')}
            style={{ background: 'conic-gradient(#EF4444,#F59E0B,#10B981,#3B82F6,#8B5CF6,#EF4444)' }}
          />
        </div>
        {custom && (
          <div className="mt-3 flex gap-3">
            {([['Main color', 'main'], ['Accent / trim', 'accent']] as const).map(([label, key]) => (
              <label key={key} className="flex flex-1 flex-col gap-1 text-xs font-semibold text-neutral-500">
                {label}
                <input type="color" value={form[key]} onChange={(e) => patch({ [key]: e.target.value })} className="h-11 w-full cursor-pointer rounded-xl border border-neutral-200 bg-white p-1" />
              </label>
            ))}
          </div>
        )}
      </div>

      <div>
        <div className="mb-2 text-[13px] font-bold text-ink">Design</div>
        {DESIGN_GROUPS.map((g) => (
          <div key={g.key} className="mb-2.5">
            <div className="mb-1 text-xs font-semibold text-neutral-500">{g.label}</div>
            <div className="flex flex-wrap gap-1.5">
              {g.items.map(([value, label]) => (
                <Choice key={value} label={label} on={form.design[g.key] === value} onClick={() => patch({ design: { ...form.design, [g.key]: value } })} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
