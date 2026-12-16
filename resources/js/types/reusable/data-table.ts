/**
 * @file types/reusable/data-table.ts
 * The full prop surface + supporting contracts for <DataTableField>.
 */

import type { Dispatch, ReactNode, SetStateAction } from 'react';
import type { CardActions } from '@/types/reusable/card';
import type { FieldDef, FieldOption, ModalMode } from '@/types/reusable/fields';
import type { PaginationMeta } from '@/types/reusable/pagination';
export type { PaginationMeta };

export const GRID =
    'sm:grid sm:grid-cols-[1.6fr_2.2fr_1.2fr_0.9fr_2.5rem] sm:items-center sm:gap-3';

export interface ColumnDef<T = object> {
    key: string;
    label: string;
    filterable?: boolean;
    searchable?: boolean;
    sortable?: boolean;
    width?: string;
    type?: string;
    typeData?: string[] | Record<string, unknown>[];
    /**
     * Drives automatic value formatting in `formatCell` (see
     * components/table/utils) instead of a bespoke `render` callback:
     * 'date' → formatDate, 'datetime' → formatDateTime, 'date-short' →
     * formatDateShort (all from '@/lib/date'). Ignored when `render` is set.
     */
    formatType?: 'date' | 'datetime' | 'date-short';
    exactFilters?: boolean;
    // | { label: string; value: unknown }[];
    render?: (value: unknown, row: T) => ReactNode;
    /** Async option loader for a `type: 'async-select'`/`'async-multi-select'` filterable column. */
    loadOptions?: (query: string) => Promise<FieldOption[]>;
    /**
     * When this column's filter changes, also clear these column filters
     * (e.g. changing Industry clears the dependent Program filter).
     */
    filterResets?: string[];
    /**
     * Controls whether this filter is shown in the filter panel, based on the
     * current values of every column filter. Omit to always show it.
     * Lets one column's filter conditionally reveal another's (e.g. an
     * "audience_batch_id" filter that only appears once "audience_type" is
     * set to "batch") without hard-coding that relationship into the table
     * components — any module can reuse this the same way.
     */
    showWhen?: (filters: Record<string, string | string[]>) => boolean;
}

/** A single segment of the status filter segmented control. */
export interface StatusFilterTab {
    value: string;
    label: string;
}

/** Presentation mode for <DataTableCardField>: a table or a stack of cards. */
export type TableViewType = 'table' | 'card';

/** Whether paging is driven by the server or sliced from the fetched set. */
export type PaginationMode = 'server' | 'client';

/** Create/edit modal state owned by DataTableField. */
export interface ModalState<T> {
    mode: ModalMode;
    row?: T;
}

/** Props handed to a caller-supplied `renderModal`. */
export interface RenderModalProps<T> {
    mode: ModalMode;
    row?: T;
    title: string;
    isLoading: boolean;
    error: string | null;
    /** Real upload progress (0–100) while a file is being sent, else null. */
    uploadProgress?: number | null;
    onClose: () => void;
    onSubmit: (values: Record<string, unknown>) => Promise<void>;
}

/** One blocking relation reported by the backend in-use guard. */
export interface InUseEntry {
    label: string;
    count: number;
}

/** One bulk action available in the multi-select action bar (see `bulkActions`). */
export interface BulkAction<T> {
    label: string;
    /** Runs against the rows currently selected; the selection clears after it resolves. */
    onRun: (rows: T[]) => Promise<void>;
    variant?: 'default' | 'danger';
}

/** One cross-page bulk action — acts on every row matching a status, not just the current page (see `crossPageBulkActions`). */
export interface CrossPageBulkAction {
    label: string;
    /** Runs against every row matching the chosen status scope, across all pages. */
    onRun: (statusScope: string) => Promise<void>;
    variant?: 'default' | 'danger';
}

export interface DataTableProps<T> {
    apiUrl: string;
    /** TanStack Query cache key for this resource. */
    apiQueryKey: string | string[];
    columns: ColumnDef<T>[];
    fields?: FieldDef<T>[];
    title?: string;
    description?: string;
    actions?: ReactNode | boolean;
    actionsCreateClassName?: string;
    renderCard?: (row: T, actions: CardActions) => ReactNode;
    renderModal?: (props: RenderModalProps<T>) => ReactNode;
    createUrl?:
        string | ((payload: Partial<Record<string, unknown>>) => string);
    updateUrl?: (row: T) => string;
    updateMethod?: 'POST' | 'PUT' | 'PATCH';
    enableCreate?: boolean;
    /** Label for the default create button (defaults to "New"). */
    createLabel?: string;
    enableEdit?: boolean;
    restoreUrl?: (row: T) => string;
    archiveUrl?: (row: T) => string;
    deleteUrl?: (row: T) => string;
    /** When set, the delete modal requires typing this exact value before Delete unlocks (GitHub-style). Return undefined to skip the typed-confirm requirement for a given row. */
    deleteConfirmText?: (row: T) => string | undefined;
    modalTitle?: (state: ModalState<T>) => string;
    onRestore?: (row: T, url: string) => Promise<void>;
    onArchive?: (row: T, url: string) => Promise<void>;
    onSuspend?: (row: T, url: string) => Promise<void>;
    onDelete?: (row: T, url: string) => Promise<void> | void;
    onCreated?: (saved: T) => void;
    onUpdated?: (saved: T) => void;
    onSaveError?: (error: Error) => void;
    onRefreshRef?: (fn: () => void) => void;
    inUseCheck?: (row: T, action: string) => Promise<InUseEntry[]>;
    enableSuspend?: boolean;
    enableStatusFilter?: boolean;
    statusFilterOptions?: StatusFilterTab[];
    /** Card view only: class for the grid wrapping the cards (default: stacked). */
    cardsClassName?: string;
    /** Soft variant: show `statusFilterOptions` as pill segments with counts in the toolbar. */
    statusSegments?: boolean;
    extraFilters?: Record<string, unknown>;
    filterControls?: ReactNode;
    listHeader?: ReactNode;
    defaultSortBy?: string;
    defaultSortDir?: 'asc' | 'desc';
    createPermission?: string;
    editPermission?: string;
    archivePermission?: string;
    deletePermission?: string;
    localModalState?: { mode: ModalMode; row?: T } | null;
    setLocalModalState?: Dispatch<
        SetStateAction<{ mode: ModalMode; row?: T } | null>
    >;
    /** Visual style. `soft` is the redesigned look (rounded 20px card, 44px controls). */
    variant?: 'default' | 'soft';
    /** Initial presentation mode. Defaults to 'table'. */
    viewType?: TableViewType;
    /** Show a Table/Card segmented toggle in the toolbar row. */
    enableViewToggle?: boolean;
    /** Server-driven paging (default) or client-side slicing of the fetched set. */
    paginationMode?: PaginationMode;
    /**
     * Custom row/card renderer. When provided, the default row/card output is
     * bypassed. In table view the column headers are still rendered above it;
     * in card view all table chrome is hidden and only this content shows.
     */
    children?: ReactNode;
    /**
     * When provided, a row's Edit action bubbles up to the caller (e.g. to open
     * a page-owned <FormModal>) instead of DataTableCardField managing an
     * internal edit modal. Only consumed by DataTableCardField; DataTableField
     * ignores it.
     */
    onEditRow?: (row: T) => void;
    /**
     * Fires whenever the (debounced) search or column filters settle, with
     * the values currently driving the table's fetch. Lets a page mirror the
     * table's own filter state into an independent request — e.g. an
     * unpaginated export/print fetch that must reflect the same filters
     * without being capped by the table's page size.
     */
    onFiltersChange?: (
        filters: Record<string, string | string[]>,
        search: string,
    ) => void;
    /**
     * Enables checkbox multi-select + a "select all (this page)" toggle,
     * with one action bar button per entry that runs against the current
     * selection. Omit to leave the table exactly as before (no checkbox
     * column, no action bar) — every existing caller is unaffected.
     */
    bulkActions?: BulkAction<T>[];
    /**
     * Identity key used for selection tracking. Defaults to `row.id` (via
     * `getRowId`); override when a table's rows are keyed by something else
     * (e.g. `group_id` for a grouped/aggregated row shape).
     */
    rowKey?: (row: T) => string;
    /**
     * When set alongside a status-scoped bulk selection, and the backend
     * response carries `status_counts` (see `PaginatedResponse`) showing more
     * matches than are loaded on the current page, an inline banner offers
     * one button per entry here to act on every matching row across all
     * pages instead of just the current page's selection.
     */
    crossPageBulkActions?: CrossPageBulkAction[];
}
