const SHORT_ID_LENGTH = 8;
const MILLISECONDS_IN_SECOND = 1_000;
const FRACTION_DIGITS = 1;
const EMPTY_VALUE_LABEL = '—';

const dateTimeFormatter = new Intl.DateTimeFormat('ru-RU', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

export function shortId(id: string): string {
  return id.slice(0, SHORT_ID_LENGTH);
}

export function formatDateTime(value: string | null): string {
  if (!value) {
    return EMPTY_VALUE_LABEL;
  }

  return dateTimeFormatter.format(new Date(value));
}

export function formatDuration(durationMs: number | null): string {
  if (durationMs === null) {
    return EMPTY_VALUE_LABEL;
  }

  if (durationMs < MILLISECONDS_IN_SECOND) {
    return `${durationMs} мс`;
  }

  return `${(durationMs / MILLISECONDS_IN_SECOND).toFixed(FRACTION_DIGITS)} с`;
}

export function formatOptionalNumber(value: number | null): string {
  return value === null ? EMPTY_VALUE_LABEL : String(value);
}
