import { formatRupees } from '@shop/shared';
import { View, StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { TextField } from '@/components/text-field';
import { useLanguage } from '@/providers/language';
import { customerNumber, type Bill } from '@/screens/new-bill/draft';
import { useCustomer } from '@/screens/new-bill/use-customer';
import { space } from '@/theme';

export function CustomerFields({ bill, onChange }: { bill: Bill; onChange: (changes: Partial<Bill>) => void }) {
  const { t } = useLanguage();
  const number = customerNumber(bill);
  const customer = useCustomer(number);
  const known = customer.data;
  const optional = ` (${t('common.optional')})`;

  return (
    <View style={styles.section}>
      <TextField
        label={t('bill.customer')}
        before="+91"
        value={bill.mobile}
        onChangeText={(mobile) => onChange({ mobile })}
        keyboardType="phone-pad"
      />
      {number && known && (
        <View accessibilityLiveRegion="polite">
          <AppText variant="row">{known.name}</AppText>
          {known.owesPaise > 0 && (
            <AppText color="due">
              {t('bill.owes')} {formatRupees(known.owesPaise)}
            </AppText>
          )}
        </View>
      )}
      {number && !known && !customer.isPending && (
        <TextField
          label={`${t('bill.customerName')} (${t('bill.newCustomer')})`}
          value={bill.name}
          onChangeText={(name) => onChange({ name })}
          autoCapitalize="words"
        />
      )}
      {bill.kind === 'gst' && (
        <>
          <TextField
            label={t('bill.buyerGstin') + optional}
            value={bill.gstin}
            onChangeText={(typed) => onChange({ gstin: typed.toUpperCase().replace(/\s/g, '') })}
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={15}
          />
          <TextField
            label={t('bill.address') + optional}
            value={bill.address}
            onChangeText={(address) => onChange({ address })}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({ section: { gap: space.m } });
