import { memo } from 'react';

import type { JobStatus, UrlCheckStatus } from '../../../shared/api';
import { Badge } from '../../../shared/ui';
import {
  JOB_STATUS_LABELS,
  JOB_STATUS_TONES,
  URL_CHECK_STATUS_LABELS,
  URL_CHECK_STATUS_TONES,
} from '../model';

interface JobStatusBadgeProps {
  status: JobStatus;
}

interface UrlCheckStatusBadgeProps {
  status: UrlCheckStatus;
}

export const JobStatusBadge = memo(function JobStatusBadge({ status }: JobStatusBadgeProps) {
  return <Badge tone={JOB_STATUS_TONES[status]}>{JOB_STATUS_LABELS[status]}</Badge>;
});

export const UrlCheckStatusBadge = memo(function UrlCheckStatusBadge({
  status,
}: UrlCheckStatusBadgeProps) {
  return <Badge tone={URL_CHECK_STATUS_TONES[status]}>{URL_CHECK_STATUS_LABELS[status]}</Badge>;
});
