import { formatRupees, parseRupees } from '@shop/shared';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { TextField } from '@/components/text-field';
import { useLanguage } from '@/providers/language';
import type { Bill } from '@/screens/new-bill/draft';
import { space } from '@/theme';

const methods = ['cash', 'upi', 'card'] as const;
type Method = (typeof methods)[number];

/** An empty box means nothing was paid that way. Null means it is not an amount. */
function read(typed: string): number | null {
  return typed.trim() === '' ? 0 : parseRupees(typed);
}

export function readPayments(bill: Bill, totalPaise: number) {
  const amounts = methods.map((method) => ({ method, amountPaise: read(bill[method]) }));
  const unreadable = amounts.some((payment) => payment.amountPaise === null);
  const paidPaise = amounts.reduce((sum, payment) => sum + (payment.amountPaise ?? 0), 0);
  return {
    payments: amounts.filter((payment) => (payment.amountPaise ?? 0) > 0),
    pendingPaise: totalPaise - paidPaise,
    problem: unreadable ? ('error.badPrice' as const) : paidPaise > totalPaise ? ('error.paidTooMuch' as const) : null,
  };
}

/** Cash, UPI and card boxes. Whatever is not entered stays pending. */
export function Payments({ bill, totalPaise, onChange }: {
  bill: Bill;
  totalPaise: number;
  onChange: (changes: Partial<Bill>) => void;
}) {
  const { t } = useLanguage();
  const { pendingPaise, problem } = readPayments(bill, totalPaise);
  const labels: Record<Method, string> = { cash: t('stock.cash'), upi: t('stock.upi'), card: t('bill.card') };

  const fillRest = (method: Method) => {
    const others = methods.filter((other) => other !== method).reduce((sum, other) => sum + (read(bill[other]) ?? 0), 0);
    const rest = Math.max(0, totalPaise - others);
    onChange({ [method]: rest === 0 ? '' : formatRupees(rest).replace('₹', '') });
  };

  return (
    <View style={styles.section}>
      {methods.map((method) => (
        <TextField
          key={method}
          label={labels[method]}
          before="₹"
          value={bill[method]}
          onChangeText={(typed) => onChange({ [method]: typed })}
          keyboardType="decimal-pad"
          error={read(bill[method]) === null ? t('error.badPrice') : null}
          after={
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${t('bill.rest')}, ${labels[method]}`}
              onPress={() => fillRest(method)}
              style={styles.rest}>
              <AppText variant="label" color="primary">
                {t('bill.rest')}
              </AppText>
            </Pressable>
          }
        />
      ))}
      {problem === 'error.paidTooMuch' && <AppText color="due">{t(problem)}</AppText>}
      <View accessible style={styles.line}>
        <AppText>{t('home.pending')}</AppText>
        <AppText variant="amount" color={pendingPaise > 0 ? 'due' : 'text'}>
          {formatRupees(Math.max(0, pendingPaise))}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: space.m },
  rest: { minHeight: 48, minWidth: 64, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.l },
  line: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.m },
});
