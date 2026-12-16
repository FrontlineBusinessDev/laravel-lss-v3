import { Archive, ArchiveRestore, Lock } from 'lucide-react';
import { RowMenu } from '@/components/RowMenu';
import type { RowMenuAction } from '@/components/RowMenu';
import { cn } from '@/lib/utils';
import {
    PILL_PRIMARY,
    PILL_SECONDARY,
} from '@/pages/developer/batches/ui/BatchDetailParts';
import type { CertificateTemplate } from '../types';

const FALLBACK_C1 = '#1E40AF';
const FALLBACK_C2 = '#B8912F';

interface TemplateCardProps {
    row: CertificateTemplate;
    settingDefault: boolean;
    onEdit: () => void;
    onSetDefault: () => void;
    onArchive: () => void;
    onRestore: () => void;
}

function Thumbnail({ row }: { row: CertificateTemplate }) {
    const portrait = row.orientation === 'portrait';
    const c1 = row.border_color || FALLBACK_C1;
    const paper = row.background_color || '#FFFFFF';

    return (
        <div className="flex h-[210px] items-center justify-center border-b border-neutral-200 bg-neutral-50">
            <div
                className="relative overflow-hidden shadow-[0_10px_24px_-10px_rgba(15,35,95,0.45)]"
                style={{
                    width: portrait ? 126 : 236,
                    height: portrait ? 178 : 167,
                    background: paper,
                }}
            >
                <div
                    className="absolute inset-[5px] border-2"
                    style={{ borderColor: c1 }}
                />
                <div
                    className="absolute inset-[9px] border"
                    style={{ borderColor: FALLBACK_C2 }}
                />
                <div
                    className="absolute top-[22%] right-4 flex flex-col gap-1.5"
                    style={{
                        left: portrait ? 16 : 28,
                        alignItems: portrait ? 'center' : 'flex-start',
                    }}
                >
                    <span className="h-[5px] w-[44%] rounded-[3px] bg-neutral-400" />
                    <span
                        className="h-2 w-[60%] rounded bg-neutral-300"
                        style={{ background: c1 }}
                    />
                    <span
                        className="h-0.5 w-[26%]"
                        style={{ background: FALLBACK_C2 }}
                    />
                    <span className="h-[3px] w-[88%] rounded-[2px] bg-neutral-300" />
                    <span className="h-[3px] w-[70%] rounded-[2px] bg-neutral-300" />
                </div>
                <span
                    className="absolute right-[18px] bottom-3.5 h-3.5 w-3.5 rounded-full"
                    style={{ background: FALLBACK_C2 }}
                />
            </div>
        </div>
    );
}

export function TemplateCard({
    row,
    settingDefault,
    onEdit,
    onSetDefault,
    onArchive,
    onRestore,
}: TemplateCardProps) {
    const archived = row.status === 'inactive';
    const menu: RowMenuAction[] = [
        archived
            ? { label: 'Restore', icon: ArchiveRestore, onClick: onRestore }
            : row.is_default
              ? {
                    label: 'Default template (protected)',
                    icon: Lock,
                    disabled: true,
                    onClick: () => {},
                }
              : { label: 'Archive', icon: Archive, onClick: onArchive },
    ];
    const pill = archived
        ? ['Archived', 'bg-neutral-100 text-neutral-500']
        : row.is_default
          ? ['Active', 'bg-success-50 text-success-800']
          : ['Not active', 'bg-neutral-100 text-neutral-500'];

    return (
        <div
            className="flex flex-col overflow-hidden rounded-[20px] border border-neutral-200 bg-white shadow-card"
            data-cy="certificate-template-card"
        >
            <Thumbnail row={row} />
            <div className="flex flex-col gap-2.5 px-[18px] py-4">
                <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                        <div className="truncate text-[15px] font-extrabold text-ink">
                            {row.name}
                        </div>
                        <div className="text-xs text-neutral-500 capitalize">
                            {row.certificate_type} · {row.orientation}
                        </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                        <span
                            className={cn(
                                'inline-flex h-[26px] items-center rounded-pill px-3 text-xs font-bold',
                                pill[1],
                            )}
                        >
                            {pill[0]}
                        </span>
                        <RowMenu actions={menu} />
                    </div>
                </div>
                <div className="flex gap-2">
                    <button
                        type="button"
                        className={`${PILL_PRIMARY} flex-1 justify-center`}
                        onClick={onEdit}
                    >
                        Edit design
                    </button>
                    <button
                        type="button"
                        className={`${PILL_SECONDARY} flex-1 justify-center disabled:opacity-50`}
                        disabled={row.is_default || archived || settingDefault}
                        onClick={onSetDefault}
                    >
                        {settingDefault ? 'Setting…' : 'Set active'}
                    </button>
                </div>
            </div>
        </div>
    );
}
