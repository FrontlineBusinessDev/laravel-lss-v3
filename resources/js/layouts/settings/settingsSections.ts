/** Title and one-line description shown above each Settings list, keyed by route. */
export const SETTINGS_SECTIONS: Record<string, { title: string; desc: string }> = {
    '/settings/users': { title: 'Users', desc: 'Manage user accounts and roles.' },
    '/settings/roles': { title: 'Roles', desc: 'Control what each role can see and do.' },
    '/settings/partner-schools': { title: 'Partner Schools', desc: 'Schools that send trainees to Frontline.' },
    '/settings/academic/industry': { title: 'Industry', desc: 'Sectors used to group programs and learning outcomes.' },
    '/settings/academic/level': { title: 'Level', desc: 'Year or grade levels of trainees.' },
    '/settings/academic/program': { title: 'Program', desc: 'Degree programs and senior high strands.' },
    '/settings/academic/program-type': { title: 'Program Type', desc: 'Kinds of training programs offered.' },
    '/settings/academic/learning-outcomes': { title: 'Learning Outcomes', desc: 'Skills trainees are expected to gain, grouped by industry.' },
    '/settings/rates/hours-discounts': { title: 'Hours Discounts', desc: 'Discount applied once a trainee reaches the minimum training hours.' },
    '/settings/rates/group-discounts': { title: 'Group Discounts', desc: 'Discount applied once a group reaches the minimum number of trainees.' },
    '/settings/leave-categories': { title: 'Leave Categories', desc: 'Types of leave trainees can file and their limits.' },
    '/settings/payment-methods': { title: 'Payment Methods', desc: 'Where trainees can send their payments.' },
    '/settings/import/logs': { title: 'Recent imports', desc: 'Every CSV import, newest first.' },
};
