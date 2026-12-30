export function formatScheduleTime(value: string | null | undefined) {
  if (!value) {
    return '-';
  }

  return `${value.slice(0, 5).replace(':', '.')} WIB`;
}
