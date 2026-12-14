import * as Yup from 'yup';
import type { RegisterPayload } from '@/types/modules/public/register';
import { registerSchema } from './registerSchema';
import type { FieldErrors, FieldKey } from './steps';

export const EMPTY_FORM: RegisterPayload = {
    first_name: '',
    last_name: '',
    email: '',
    birthday: '',
    birth_place: '',
    gender: '',
    mobile_number: '',
    address: '',
    emergency_contact_name: '',
    emergency_contact_number: '',
    school_id: '',
    academic_program_id: '',
    academic_level_id: '',
    required_hours: '',
    resume: null,
    endorsement_letter: null,
    moa: null,
    liability_waiver: null,
};

/** Runs the full schema and returns one message per failing field. */
export async function validateAll(data: RegisterPayload): Promise<FieldErrors> {
    try {
        await registerSchema.validate(data, { abortEarly: false });

        return {};
    } catch (error) {
        if (!(error instanceof Yup.ValidationError)) {
            return {};
        }

        const fieldErrors: FieldErrors = {};

        for (const inner of error.inner) {
            const key = inner.path as FieldKey | undefined;

            if (key && !(key in fieldErrors)) {
                fieldErrors[key] = inner.message;
            }
        }

        return fieldErrors;
    }
}
/** Maps the backend's `{errors: {field: string[]}}` shape to one message per field. */
export function fieldErrorsFromApi(
    errors: Record<string, string[]>,
): FieldErrors {
    const fieldErrors: FieldErrors = {};

    for (const [key, messages] of Object.entries(errors)) {
        fieldErrors[key as FieldKey] = messages[0];
    }

    return fieldErrors;
}
