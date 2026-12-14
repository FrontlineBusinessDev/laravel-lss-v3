import type { RegisterPayload } from '@/types/modules/public/register';

export type FieldKey = keyof RegisterPayload;
export type FieldErrors = Partial<Record<FieldKey, string>>;

export interface StepDef {
    id: string;
    label: string;
    title: string;
    hint: string;
    fields: FieldKey[];
}

export const STEPS: StepDef[] = [
    {
        id: 'about',
        label: 'About you',
        title: 'Tell us about yourself',
        hint: 'Your name and basic details, as they appear on your school records.',
        fields: [
            'first_name',
            'last_name',
            'email',
            'mobile_number',
            'birthday',
            'birth_place',
            'gender',
        ],
    },
    {
        id: 'contact',
        label: 'Contact',
        title: 'Where can we reach you?',
        hint: 'Your home address and someone we can call in case of an emergency.',
        fields: [
            'address',
            'emergency_contact_name',
            'emergency_contact_number',
        ],
    },
    {
        id: 'school',
        label: 'School',
        title: 'Your school and program',
        hint: 'Choose your partner school and the program you are enrolled in.',
        fields: [
            'school_id',
            'academic_program_id',
            'academic_level_id',
            'required_hours',
        ],
    },
    {
        id: 'documents',
        label: 'Documents',
        title: 'Upload your documents',
        hint: 'Only your resume is required. You can add the other documents later.',
        fields: ['resume', 'endorsement_letter', 'moa', 'liability_waiver'],
    },
];

/** Index of the first step that contains a field with an error, or -1. */
export function firstStepWithError(errors: FieldErrors): number {
    return STEPS.findIndex((step) => step.fields.some((key) => errors[key]));
}
