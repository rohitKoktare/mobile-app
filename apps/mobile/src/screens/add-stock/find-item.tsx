import { cleanCode, isImei, type TextKey } from '@shop/shared';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { randomUUID } from 'expo-crypto';
import { router } from 'expo-router';
import { useDeferredValue, useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Scanner } from '@/components/scanner';
import { Screen } from '@/components/screen';
import { SummaryRow } from '@/components/summary-row';
import { TextField } from '@/components/text-field';
import { isOffline } from '@/lib/is-offline';
import { supabase } from '@/lib/supabase';
import { useLanguage } from '@/providers/language';
import { useDraft } from '@/screens/add-stock/draft';
import { findImeiProblem } from '@/screens/add-stock/imei-problem';
import { useColors } from '@/theme';

async function findProducts(text: string) {
  return (await supabase.rpc('find_products', { p_text: text }).throwOnError()).data;
}

type Found = Awaited<ReturnType<typeof findProducts>>[number];

/** Finds the product for a scanned code or typed name. An IMEI is kept until the phone model is chosen. */
export function FindItem() {
  const { t } = useLanguage();
  const colors = useColors();
  const { draft, openItem } = useDraft();
  const [search, setSearch] = useState('');
  const [imei, setImei] = useState<string | null>(null);
  const [newCode, setNewCode] = useState<string | null>(null);
  const [notice, setNotice] = useState<TextKey | null>(null);
  const checking = useRef(false);

  const wanted = useDeferredValue(search.trim());
  const results = useQuery({
    queryKey: ['products', 'find', wanted],
    queryFn: () => findProducts(wanted),
    placeholderData: keepPreviousData,
  });
  // With an IMEI in hand only phones make sense.
  const matches = (results.data ?? []).filter((product) => !imei || product.kind === 'phone');
  const firstPhone = (code: string | null) => (code ? [[code]] : []);

  const open = (product: Found) => {
    const listed = draft.items.find((item) => item.productId === product.id);
    if (listed) {
      openItem(imei ? { ...listed, imeis: [...listed.imeis, [imei]], imeiOpen: true } : listed);
    } else {
      openItem({
        productId: product.id,
        kind: product.kind,
        title: [product.name, product.variant].filter(Boolean).join(', '),
        hasBarcode: product.barcode !== null,
        gstRateBp: product.gst_rate_bp,
        newProduct: null,
        quantity: 1,
        imeis: product.kind === 'phone' ? firstPhone(imei) : [],
        imeiOpen: imei !== null,
        costPaise: null,
      });
    }
    router.replace('/add-stock/item');
  };

  const openNew = () => {
    const listed = newCode && draft.items.find((item) => item.newProduct?.barcode === newCode);
    if (listed) {
      openItem(listed);
    } else {
      const kind = imei ? 'phone' : 'accessory';
      openItem({
        productId: randomUUID(),
        kind,
        title: '',
        hasBarcode: newCode !== null,
        gstRateBp: 1800,
        newProduct: {
          kind,
          name: newCode ? '' : search.trim(),
          variant: '',
          barcode: newCode,
          hsn: '',
          gstRateBp: 1800,
          pricePaise: 0,
          lowStockLimit: null,
        },
        quantity: 1,
        imeis: firstPhone(imei),
        imeiOpen: imei !== null,
        costPaise: null,
      });
    }
    router.replace('/add-stock/item');
  };

  const handleCode = async (raw: string) => {
    // The camera keeps sending codes, so any that arrive during a check are skipped.
    if (checking.current) return;
    checking.current = true;
    const code = cleanCode(raw);
    try {
      if (isImei(code)) {
        const problem = await findImeiProblem(code, draft.items.flatMap((item) => item.imeis));
        setNotice(problem ?? 'find.gotImei');
        setImei(problem ? null : code);
        setNewCode(null);
        return;
      }
      const product = (await findProducts(code)).find(
        (found) => found.barcode === code || found.sku.toLowerCase() === code.toLowerCase(),
      );
      if (product) return open(product);
      setNotice('find.unknownCode');
      setNewCode(code);
    } catch (error) {
      setNotice(isOffline(error) ? 'state.offline' : 'state.failed');
    } finally {
      checking.current = false;
    }
  };

  const submitTyped = () => {
    // Only numbers are treated as a code. Anything else is a name, and the list already shows its matches.
    const typed = cleanCode(search);
    if (/^\d{8,15}$/.test(typed)) void handleCode(typed);
  };

  return (
    <Screen
      title={t('find.title')}
      closeLabel={t('common.back')}
      onClose={() => router.back()}
      top={<Scanner hint={t('find.hint')} onCode={(code) => void handleCode(code)} />}
      footer={<Button look={newCode || imei ? 'main' : 'outline'} label={t('find.new')} onPress={openNew} />}>
      {notice && (
        <AppText accessibilityLiveRegion="polite" color={notice === 'imei.inStock' ? 'due' : 'text'}>
          {newCode && `${newCode}. `}
          {t(notice)}
        </AppText>
      )}
      <TextField
        label={t('find.search')}
        value={search}
        onChangeText={(typed) => {
          setSearch(typed);
          setNewCode(null);
        }}
        autoCorrect={false}
        returnKeyType="search"
        onSubmitEditing={submitTyped}
      />
      {results.isPending && <ActivityIndicator color={colors.primary} accessibilityLabel={t('state.loading')} />}
      {results.isError && (
        <AppText color="due">{t(isOffline(results.error) ? 'state.offline' : 'state.failed')}</AppText>
      )}
      {results.data && matches.length === 0 && <AppText color="textMuted">{t('find.none')}</AppText>}
      <View>
        {matches.map((product) => (
          <SummaryRow
            key={product.id}
            title={product.name}
            hint={[product.variant, product.barcode ?? product.sku].filter(Boolean).join(', ')}
            value=""
            onPress={() => open(product)}
          />
        ))}
      </View>
    </Screen>
  );
}
