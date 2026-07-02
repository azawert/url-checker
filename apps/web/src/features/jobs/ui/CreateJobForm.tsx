import { memo, type SubmitEvent, useState } from 'react';

import { getErrorMessage } from '../../../shared/lib';
import { Button, Checkbox, ErrorText, Panel, Textarea } from '../../../shared/ui';
import {
  CREATE_JOB_TEXTAREA_ROWS,
  MAX_VISIBLE_VALIDATION_ERRORS,
  useCreateJobMutation,
  useJobsUiStore,
  useUrlListValidation,
} from '../model';

export const CreateJobForm = memo(function CreateJobForm() {
  const [hasTriedSubmit, setHasTriedSubmit] = useState(false);
  const createFormText = useJobsUiStore((state) => state.createFormText);
  const setCreateFormText = useJobsUiStore((state) => state.setCreateFormText);
  const autoSelectCreatedJob = useJobsUiStore((state) => state.autoSelectCreatedJob);
  const setAutoSelectCreatedJob = useJobsUiStore((state) => state.setAutoSelectCreatedJob);
  const selectedJobId = useJobsUiStore((state) => state.selectedJobId);

  const validation = useUrlListValidation(createFormText);
  const createJob = useCreateJobMutation();
  const visibleErrors = validation.errors.slice(0, MAX_VISIBLE_VALIDATION_ERRORS);
  const shouldShowValidation = hasTriedSubmit || createFormText.trim().length > 0;
  const canSubmit = !createJob.isPending && validation.isValid;

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setHasTriedSubmit(true);

    if (!validation.isValid) {
      return;
    }

    await createJob.mutateAsync(validation.urls);
    setCreateFormText('');
    setHasTriedSubmit(false);
  }

  return (
    <Panel subtitle="Каждый URL должен быть на отдельной строке" title="Создать задание">
      <form
        className="create-job-form"
        onSubmit={(evt) => {
          handleSubmit(evt).catch(() => null);
        }}
      >
        <Textarea
          invalid={shouldShowValidation && visibleErrors.length > 0}
          onChange={(event) => setCreateFormText(event.target.value)}
          placeholder="https://example.com"
          rows={CREATE_JOB_TEXTAREA_ROWS}
          value={createFormText}
        />

        <Checkbox
          checked={autoSelectCreatedJob}
          description="Если включено, новое задание сразу откроется в деталях"
          label="Открывать созданное задание"
          onChange={(event) => setAutoSelectCreatedJob(event.target.checked)}
        />

        {shouldShowValidation && visibleErrors.length > 0 ? (
          <div className="create-job-form__errors">
            {visibleErrors.map((error, idx) => (
              <ErrorText compact key={error + idx}>
                {error}
              </ErrorText>
            ))}
          </div>
        ) : null}

        {createJob.error ? <ErrorText compact>{getErrorMessage(createJob.error)}</ErrorText> : null}

        {selectedJobId ? (
          <p className="create-job-form__note">Выбрано задание: {selectedJobId}</p>
        ) : null}

        <Button disabled={!canSubmit} type="submit" variant="primary">
          {createJob.isPending ? 'Создаем...' : 'Запустить проверку'}
        </Button>
      </form>
    </Panel>
  );
});
