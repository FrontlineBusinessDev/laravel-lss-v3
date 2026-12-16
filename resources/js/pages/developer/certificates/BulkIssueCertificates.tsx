import { CheckCircle2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Modal } from '@/components/Modal';
import { useToast } from '@/components/Toast';
import { AsyncSelectField } from '@/hooks/use-async-select-field';
import { apiFetchJson } from '@/lib/apiFetch';
import {
    PILL_PRIMARY,
    PILL_SECONDARY,
} from '@/pages/developer/batches/ui/BatchDetailParts';
import type { FieldOption } from '@/types/reusable/fields';

type AppliesTo = 'trainee' | 'seminar';

interface ListPayload {
    data: { id: number }[];
    meta: { total: number; last_page: number };
}

interface LookupItem {
    id: number;
    title?: string;
    name?: string;
}

interface BulkIssueButtonProps {
    appliesTo: AppliesTo;
    /** Route that lists records, e.g. `/certificates/trainees`. Issue posts go to `${listUrl}/{id}/issue`. */
    listUrl: string;
    /** Bump to refetch the eligible count after rows change. */
    refreshKey: number;
    onDone: (issued: number) => void;
}

const ELIGIBLE_QUERY = 'filters[status]=not_issued';

async function loadOptions(
    path: string,
    appliesTo: AppliesTo,
    query: string,
    key: 'title' | 'name',
): Promise<FieldOption[]> {
    const typeParam = key === 'title' ? 'applies_to' : 'certificate_type';
    const res = await apiFetchJson<LookupItem[]>(
        `${path}?status=active&${typeParam}=${appliesTo}&q=${encodeURIComponent(query)}`,
    );

    return (res.data ?? []).map((item) => ({
        value: String(item.id),
        label: (key === 'title' ? item.title : item.name) ?? '',
    }));
}

async function fetchEligibleIds(listUrl: string): Promise<number[]> {
    const ids: number[] = [];
    let page = 1;
    let lastPage = 1;

    do {
        const res = await apiFetchJson<ListPayload>(
            `${listUrl}/pagination-search?${ELIGIBLE_QUERY}&per_page=100&page=${page}`,
        );

        ids.push(...(res.data?.data ?? []).map((row) => row.id));
        lastPage = res.data?.meta.last_page ?? 1;
        page += 1;
    } while (page <= lastPage);

    return ids;
}

export function BulkIssueButton({
    appliesTo,
    listUrl,
    refreshKey,
    onDone,
}: BulkIssueButtonProps) {
    const { showToast } = useToast();
    const [count, setCount] = useState(0);
    const [open, setOpen] = useState(false);
    const [citationId, setCitationId] = useState<unknown>(null);
    const [templateId, setTemplateId] = useState<unknown>(null);
    const [progress, setProgress] = useState<number | null>(null);

    useEffect(() => {
        let cancelled = false;

        apiFetchJson<ListPayload>(
            `${listUrl}/pagination-search?${ELIGIBLE_QUERY}&per_page=1`,
        )
            .then((res) => {
                if (!cancelled) {
                    setCount(res.data?.meta.total ?? 0);
                }
            })
            .catch(() => undefined);

        return () => {
            cancelled = true;
        };
    }, [listUrl, refreshKey]);

    function close() {
        if (progress !== null) {
            return;
        }

        setOpen(false);
        setCitationId(null);
        setTemplateId(null);
    }

    async function run() {
        setProgress(0);
        let issued = 0;

        try {
            const ids = await fetchEligibleIds(listUrl);

            for (const id of ids) {
                await apiFetchJson(`${listUrl}/${id}/issue`, {
                    method: 'POST',
                    body: JSON.stringify({
                        citation_id: citationId,
                        template_id: templateId || null,
                    }),
                });
                issued += 1;
                setProgress(issued);
            }
        } catch {
            showToast(
                `Stopped after ${issued} certificate${issued === 1 ? '' : 's'}. Some could not be issued.`,
                'error',
            );
        } finally {
            setProgress(null);
            setOpen(false);
            setCitationId(null);
            setTemplateId(null);
            onDone(issued);
        }
    }

    const noun = appliesTo === 'trainee' ? 'trainee' : 'seminar';

    return (
        <>
            <button
                type="button"
                className={`${PILL_PRIMARY} shadow-popover disabled:opacity-50`}
                disabled={count === 0}
                onClick={() => setOpen(true)}
                data-cy="certificates-bulk-issue-button"
            >
                <CheckCircle2 size={16} />
                Issue eligible ({count})
            </button>

            <Modal
                open={open}
                onClose={close}
                variant="soft"
                maxWidth={560}
                title="Issue eligible certificates"
                description={`Choose the citation and (optionally) the template to use for all ${count} eligible ${noun} certificates.`}
                data-cy="certificates-bulk-issue-modal"
            >
                <div className="mb-3.5">
                    <label className="mb-1.5 block text-[13px] font-bold text-ink">
                        Citation
                    </label>
                    <AsyncSelectField
                        value={citationId}
                        onChange={setCitationId}
                        placeholder="Select a citation…"
                        loadOptions={(q) =>
                            loadOptions(
                                '/certificates/citations/lookup',
                                appliesTo,
                                q,
                                'title',
                            )
                        }
                    />
                </div>
                <div className="mb-5">
                    <label className="mb-1.5 block text-[13px] font-bold text-ink">
                        Template (optional)
                    </label>
                    <AsyncSelectField
                        value={templateId}
                        onChange={setTemplateId}
                        placeholder="Default layout"
                        loadOptions={(q) =>
                            loadOptions(
                                '/certificates/templates/lookup',
                                appliesTo,
                                q,
                                'name',
                            )
                        }
                    />
                </div>
                <div className="flex gap-2">
                    <button
                        type="button"
                        className={`${PILL_SECONDARY} flex-1 justify-center`}
                        onClick={close}
                        disabled={progress !== null}
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        className={`${PILL_PRIMARY} flex-1 justify-center disabled:opacity-50`}
                        disabled={!citationId || progress !== null}
                        onClick={() => void run()}
                    >
                        {progress === null
                            ? `Issue ${count} certificates`
                            : `Issuing… ${progress} / ${count}`}
                    </button>
                </div>
            </Modal>
        </>
    );
}
