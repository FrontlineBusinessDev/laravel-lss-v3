import { FileCheck2, FileText, ScanLine, ShieldCheck, UserRound  } from 'lucide-react';
import type {LucideIcon} from 'lucide-react';
import { cn } from '@/lib/utils';
import { documentTypeLabel } from '@/types/modules/developer/documents';

interface TypeStyle {
    icon: LucideIcon;
    /** Pill: background, text, border. */
    pill: string;
    /** Icon tile and progress bar colours. */
    tile: string;
    bar: string;
}

const STYLES: Record<string, TypeStyle> = {
    resume: { icon: UserRound, pill: 'bg-brand-50 text-brand-700 border-brand-100', tile: 'bg-brand-50 text-brand-700', bar: 'bg-brand-500' },
    'endorsement-letter': { icon: FileText, pill: 'bg-sky-50 text-sky-700 border-sky-200', tile: 'bg-sky-50 text-sky-700', bar: 'bg-sky-500' },
    moa: { icon: FileCheck2, pill: 'bg-success-50 text-success-800 border-success-100', tile: 'bg-success-50 text-success-800', bar: 'bg-success-400' },
    'liability-waiver': { icon: ShieldCheck, pill: 'bg-warning-50 text-warning-800 border-warning-100', tile: 'bg-warning-50 text-warning-800', bar: 'bg-warning-400' },
    'scanned-evaluations': { icon: ScanLine, pill: 'bg-purple-50 text-purple-700 border-purple-200', tile: 'bg-purple-50 text-purple-700', bar: 'bg-purple-500' },
};

const FALLBACK: TypeStyle = { ...STYLES.resume, icon: FileText };

export const typeStyle = (type: string): TypeStyle => STYLES[type] ?? FALLBACK;

export function TypeBadge({ type }: { type: string }) {
    const { icon: Icon, pill } = typeStyle(type);

    return (
        <span className={cn('inline-flex items-center gap-1.5 rounded-pill border py-1 pr-3 pl-2 text-xs font-bold whitespace-nowrap', pill)}>
            <Icon size={13} strokeWidth={2} />
            {documentTypeLabel(type)}
        </span>
    );
}
