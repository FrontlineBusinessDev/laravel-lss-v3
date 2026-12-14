import { Head } from '@inertiajs/react';
import { useMutation } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { ApiError } from '@/api-service-layer/client';
import { publicRegisterService } from '@/api-service-layer/public/register';
import type { RegisterPayload } from '@/types/modules/public/register';
import { EMPTY_FORM, fieldErrorsFromApi, validateAll } from './helpers';
import {
    AboutStep,
    ContactStep,
    DocumentsStep,
    SchoolStep,
} from './StepPanels';
import type { Option } from './StepPanels';
import { firstStepWithError, STEPS } from './steps';
import type { FieldErrors, FieldKey } from './steps';
import { RegisterHeader, Shell, Stepper } from './ui';

interface PublicBatch {
    batch_code: string;
    setup: 'f2f' | 'online';
    status: string;
    is_public_url_enable: boolean;
    date_started: string | null;
    industry: string | null;
    program: string | null;
}
const PILL_BTN =
    'inline-flex h-12 items-center justify-center gap-2 rounded-pill px-6 text-sm font-bold transition-colors disabled:opacity-60';

export default function PublicRegisterPage({
    token,
    batch,
    schools,
    academicPrograms,
    academicLevels,
    metaDescription,
}: {
    token: string;
    batch: PublicBatch;
    schools: Option[];
    academicPrograms: Option[];
    academicLevels: Option[];
    metaDescription: string;
}) {
    const pageTitle = `Batch Registration · ${batch.batch_code}`;
    const setupLabel = batch.setup === 'f2f' ? 'Face to Face' : 'Online';
    const [data, setData] = useState<RegisterPayload>(EMPTY_FORM);
    const [errors, setErrors] = useState<FieldErrors>({});
    const [step, setStep] = useState(0);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [succeeded, setSucceeded] = useState(false);
    const isLast = step === STEPS.length - 1;

    const setField = <K extends FieldKey>(
        key: K,
        value: RegisterPayload[K],
    ) => {
        setData((prev) => ({ ...prev, [key]: value }));
        setErrors((prev) => ({ ...prev, [key]: undefined }));
    };
    const goTo = (index: number) => {
        setStep(index);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const mutation = useMutation({
        mutationFn: (payload: RegisterPayload) =>
            publicRegisterService.submit(token, payload),
        onSuccess: () => setSucceeded(true),
        onError: (error: unknown) => {
            // Field-level validation errors (422 from storeRules()) go under the
            // relevant field and jump back to that step; anything else (closed
            // batch, network failure, a 500) surfaces as one banner.
            if (error instanceof ApiError && error.errors) {
                const apiErrors = fieldErrorsFromApi(error.errors);
                setErrors(apiErrors);
                setSubmitError(null);
                const target = firstStepWithError(apiErrors);

                if (target >= 0) {
                    goTo(target);
                }

                return;
            }

            setErrors({});
            setSubmitError(
                error instanceof Error
                    ? error.message
                    : 'Something went wrong. Please try again.',
            );
        },
    });

    if (succeeded) {
        return (
            <Shell>
                <div
                    className="flex flex-col items-center py-8 text-center"
                    data-cy="index-div-8"
                >
                    <CheckCircle2
                        className="mb-4 h-14 w-14 text-success-600"
                        data-cy="index-check-circle2-9"
                    />
                    <h1
                        className="text-2xl font-extrabold tracking-tight text-ink"
                        data-cy="index-h1-registration-received"
                    >
                        Registration received
                    </h1>
                    <p
                        className="mt-2 max-w-md text-sm text-neutral-500"
                        data-cy="index-p-11"
                    >
                        Registration submitted successfully. Our team will be in
                        touch.
                    </p>
                    <p
                        className="mt-3 rounded-pill bg-brand-50 px-3 py-1 font-mono text-xs text-brand-700"
                        data-cy="index-p-12"
                    >
                        {batch.batch_code}
                    </p>
                </div>
            </Shell>
        );
    }

    const header = (
        <RegisterHeader
            code={batch.batch_code}
            program={batch.program ?? '—'}
            setup={setupLabel}
        />
    );

    // Registration closed unless the batch is active AND its public link is
    // enabled (an admin can disable the link from the batches list).
    if (batch.status !== 'active' || !batch.is_public_url_enable) {
        return (
            <Shell>
                {header}
                <p
                    className="rounded-2xl bg-neutral-50 px-4 py-8 text-center text-sm text-neutral-500"
                    data-cy="index-p-registration-for-this-batch-is-currently"
                >
                    Registration for this batch is currently closed.
                </p>
            </Shell>
        );
    }

    const next = async () => {
        const all = await validateAll(data);
        const own: FieldErrors = {};

        for (const key of STEPS[step].fields) {
            if (all[key]) {
                own[key] = all[key];
            }
        }

        setErrors(own);

        if (Object.keys(own).length === 0) {
            goTo(step + 1);
        }
    };
    const submit = async (e: FormEvent) => {
        e.preventDefault();
        setSubmitError(null);

        if (!isLast) {
            await next();

            return;
        }

        const all = await validateAll(data);
        setErrors(all);

        if (Object.keys(all).length > 0) {
            goTo(Math.max(0, firstStepWithError(all)));

            return;
        }

        try {
            await mutation.mutateAsync(data);
        } catch {
            // Field/banner state is already set by the mutation's onError.
        }
    };

    const panel = { data, errors, setField };
    const current = STEPS[step];

    return (
        <Shell>
            {/* og:* / twitter:* tags are server-rendered into the Blade <head>
                (see PublicRegistrationController::show + app.blade.php) so
                Facebook's non-JS crawler can scrape them. Only the plain
                description is kept here for in-browser consumers. */}
            <Head title={pageTitle}>
                <meta
                    head-key="description"
                    name="description"
                    content={metaDescription}
                />
            </Head>

            {header}
            <Stepper current={step} />

            {submitError && (
                <p
                    role="alert"
                    className="mb-4 rounded-xl bg-danger-50 px-3.5 py-2.5 text-sm font-medium text-danger-800"
                    data-cy="index-p-24"
                >
                    {submitError}
                </p>
            )}

            <form onSubmit={submit} noValidate data-cy="index-form-submit">
                <div className="mb-5">
                    <p className="text-xs font-bold tracking-wide text-brand-600 uppercase">
                        Step {step + 1} of {STEPS.length}
                    </p>
                    <h2 className="mt-1 text-xl font-extrabold tracking-tight text-ink">
                        {current.title}
                    </h2>
                    <p className="mt-1 text-sm text-neutral-500">
                        {current.hint}
                    </p>
                </div>

                {step === 0 && <AboutStep {...panel} />}
                {step === 1 && <ContactStep {...panel} />}
                {step === 2 && (
                    <SchoolStep
                        {...panel}
                        schools={schools}
                        programs={academicPrograms}
                        levels={academicLevels}
                    />
                )}
                {step === 3 && <DocumentsStep {...panel} />}

                <div className="mt-8 flex items-center justify-between gap-3">
                    {step > 0 ? (
                        <button
                            type="button"
                            onClick={() => goTo(step - 1)}
                            className={`${PILL_BTN} border border-neutral-200 bg-white text-ink hover:bg-brand-50`}
                            data-cy="index-button-back"
                        >
                            <ArrowLeft size={16} />
                            Back
                        </button>
                    ) : (
                        <span />
                    )}
                    <button
                        type="submit"
                        disabled={mutation.isPending}
                        className={`${PILL_BTN} bg-brand-500 text-white hover:bg-brand-600 ${isLast ? 'flex-1 sm:min-w-52 sm:flex-none' : ''}`}
                        data-cy="index-button-submit"
                    >
                        {mutation.isPending && (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        )}
                        {isLast ? 'Submit registration' : 'Next'}
                        {!isLast && <ArrowRight size={16} />}
                    </button>
                </div>
            </form>
        </Shell>
    );
}
