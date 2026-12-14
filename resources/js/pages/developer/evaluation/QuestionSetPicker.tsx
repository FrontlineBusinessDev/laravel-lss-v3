import { FolderPlus } from 'lucide-react';
import { useState } from 'react';
import { softInputCls } from '@/components/form/Field';
import { Modal } from '@/components/Modal';
import { cn } from '@/lib/utils';
import { PILL_PRIMARY } from '@/pages/developer/batches/ui/BatchDetailParts';

export interface SetPill {
    value: number | string;
    label: string;
}

interface Props {
    isTrainer: boolean;
    pills: SetPill[];
    selected: number | string | null;
    onSelect: (value: number | string) => void;
    availableIndustries: Array<{ id: number; name: string }>;
    /** Called after a new set is chosen/named, so the parent can open "Add question". */
    onAdded: (value: number | string) => void;
}

/** Set pills (Academic Industry for Trainer, free-text set for Seminar) + the "Add set" modal. */
export function QuestionSetPicker({
    isTrainer,
    pills,
    selected,
    onSelect,
    availableIndustries,
    onAdded,
}: Props) {
    const [open, setOpen] = useState(false);
    const [name, setName] = useState('');
    const free = availableIndustries.filter(
        (ind) => !pills.some((p) => p.value === ind.id),
    );

    function confirm(value: number | string) {
        setOpen(false);
        onAdded(value);
    }

    return (
        <>
            <div className="flex flex-wrap items-center gap-2.5">
                {pills.map((pill) => (
                    <button
                        key={String(pill.value)}
                        type="button"
                        aria-pressed={selected === pill.value}
                        onClick={() => onSelect(pill.value)}
                        className={cn(
                            'h-10 rounded-pill border px-[18px] text-sm font-bold transition-colors',
                            selected === pill.value
                                ? 'border-brand-500 bg-brand-500 text-white'
                                : 'border-neutral-200 bg-white text-ink hover:bg-brand-50',
                        )}
                    >
                        {pill.label}
                    </button>
                ))}
                <button
                    type="button"
                    onClick={() => {
                        setName('');
                        setOpen(true);
                    }}
                    className="inline-flex h-10 items-center gap-2 rounded-pill border border-dashed border-neutral-300 px-4 text-sm font-semibold text-neutral-500 hover:bg-brand-50"
                >
                    <FolderPlus size={16} />
                    Add set
                </button>
            </div>

            <Modal
                open={open}
                onClose={() => setOpen(false)}
                title="Add set"
                maxWidth={420}
                variant="soft"
                icon={<FolderPlus size={20} />}
            >
                {isTrainer ? (
                    <div className="flex flex-col gap-3">
                        <p className="text-sm text-neutral-500">
                            Pick the Academic Industry this new question set
                            belongs to.
                        </p>
                        <div className="flex flex-col gap-1.5">
                            {free.map((ind) => (
                                <button
                                    key={ind.id}
                                    type="button"
                                    onClick={() => confirm(ind.id)}
                                    className="h-11 rounded-xl border border-neutral-200 px-3.5 text-left text-sm font-semibold text-ink hover:bg-brand-50"
                                >
                                    {ind.name}
                                </button>
                            ))}
                            {free.length === 0 && (
                                <p className="text-xs text-neutral-400">
                                    Every active Academic Industry already has a
                                    set.
                                </p>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col gap-3">
                        <p className="text-sm text-neutral-500">
                            Name the new seminar-type question set (e.g.
                            "Compliance &amp; Softskills Seminars").
                        </p>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            onKeyDown={(e) =>
                                e.key === 'Enter' &&
                                name.trim() &&
                                confirm(name.trim())
                            }
                            placeholder="Set name"
                            className={softInputCls}
                        />
                        <button
                            type="button"
                            className={`${PILL_PRIMARY} justify-center disabled:opacity-50`}
                            disabled={!name.trim()}
                            onClick={() => confirm(name.trim())}
                        >
                            Continue
                        </button>
                    </div>
                )}
            </Modal>
        </>
    );
}
