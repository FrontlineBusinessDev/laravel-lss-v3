import EvaluationPrimaryLayout from '@/layouts/evaluation/EvaluationPrimaryLayout';
import { EvaluationQuestionnaireSetup } from '../EvaluationQuestionnaireSetup';

export default function SelfQuestionnairePage() {
    return (
        <EvaluationPrimaryLayout>
            <div
                className="flex flex-col gap-4"
                data-cy="self-questionnaire-tab-div-1"
            >
                <EvaluationQuestionnaireSetup category="Self" />
            </div>
        </EvaluationPrimaryLayout>
    );
}
