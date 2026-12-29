import { formatDay, formatRupees, todayInIndia, type Language } from '@shop/shared';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import type { ReportRow } from '@/screens/customers/report/queries';

function cell(value: string): string {
  return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

export function buildReportCsv(rows: ReportRow[], language: Language): string {
  const header = ['Name', 'Phone', 'Orders', 'Pieces', 'Spent', 'Last bought', 'Consent'];
  const lines = rows.map((row) =>
    [
      row.name,
      row.phone,
      String(row.orders),
      String(row.pieces),
      formatRupees(row.spent_paise),
      formatDay(todayInIndia(new Date(row.last_bought_at)), language),
      row.consent ? 'Yes' : 'No',
    ]
      .map(cell)
      .join(','),
  );
  return [header.join(','), ...lines].join('\n');
}

/** Writes the CSV to a cache file and opens the share sheet. False when sharing is not available here. */
export async function shareReportCsv(csv: string, dialogTitle: string): Promise<boolean> {
  if (!(await Sharing.isAvailableAsync())) return false;
  const file = new File(Paths.cache, `customer-report-${Date.now()}.csv`);
  file.create({ overwrite: true });
  await file.write(csv);
  await Sharing.shareAsync(file.uri, {
    mimeType: 'text/csv',
    dialogTitle,
    UTI: 'public.comma-separated-values-text',
  });
  return true;
}
