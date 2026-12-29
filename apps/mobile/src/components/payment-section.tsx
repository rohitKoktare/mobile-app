import { formatRupees, parseRupees } from '@shop/shared';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Choice } from '@/components/choice';
import { TextField } from '@/components/text-field';
import { useLanguage } from '@/providers/language';
import { space } from '@/theme';

export type PayMethod = 'cash' | 'upi' | 'bank';

/** Reads the "Paid now" box: empty means nothing was paid, null means it is not a usable amount. */
export function readPaid(typed: string, totalPaise: number): number | null {
  if (typed.trim() === '') return 0;
  const paise = parseRupees(typed);
  return paise !== null && paise <= totalPaise ? paise : null;
}

/** Total of a vendor bill, what is paid now and what is left. */
export function PaymentSection({ totalPaise, taxPaise, paid, onPaid, method, onMethod }: {
  totalPaise: number;
  taxPaise: number;
  paid: string;
  onPaid: (typed: string) => void;
  method: PayMethod;
  onMethod: (method: PayMethod) => void;
}) {
  const { t } = useLanguage();
  const paidPaise = readPaid(paid, totalPaise);
  const left = totalPaise - (paidPaise ?? 0);
  return (
    <View style={styles.section}>
      <Line
        label={taxPaise > 0 ? `${t('stock.totalWithGst')} ${formatRupees(taxPaise)}` : t('stock.total')}
        value={formatRupees(totalPaise)}
      />
      <TextField
        label={t('stock.paidNow')}
        before="₹"
        value={paid}
        onChangeText={onPaid}
        keyboardType="decimal-pad"
        error={paidPaise !== null ? null : t(parseRupees(paid) === null ? 'error.badPrice' : 'error.paidTooMuch')}
      />
      {paidPaise !== null && paidPaise > 0 && (
        <Choice
          label={t('stock.paidNow')}
          value={method}
          onChange={onMethod}
          options={[
            { value: 'cash', label: t('stock.cash') },
            { value: 'upi', label: t('stock.upi') },
            { value: 'bank', label: t('stock.bank') },
          ]}
        />
      )}
      <Line label={t('stock.leftToPay')} value={formatRupees(left)} due={left > 0} />
    </View>
  );
}

function Line({ label, value, due = false }: { label: string; value: string; due?: boolean }) {
  return (
    <View accessible style={styles.line}>
      <AppText style={styles.label}>{label}</AppText>
      <AppText variant="amount" color={due ? 'due' : 'text'} style={styles.value}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: space.m },
  line: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.m },
  label: { flexShrink: 1 },
  value: { flexShrink: 0, fontVariant: ['tabular-nums'] },
});
