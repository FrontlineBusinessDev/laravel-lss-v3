/**
 * @file api-service-layer/developer/settings-counts.ts
 * Total / active record counts behind the Settings tab badges and stat lines.
 */

import { http, unwrap } from '../client';

export interface SettingsCount {
    total: number;
    active: number;
}

export type SettingsCounts = Partial<
    Record<
        'users' | 'partner_schools' | 'leave_categories' | 'payment_methods',
        SettingsCount
    >
>;

export const settingsCountsService = {
    get: async (): Promise<SettingsCounts> =>
        unwrap<SettingsCounts>(await http.get('/settings/counts')),
};
