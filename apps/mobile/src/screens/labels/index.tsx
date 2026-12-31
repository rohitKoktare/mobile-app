import {
  formatRupees, labelSize, labelSizes, labelSvg, MAX_LABELS, unescapeXml, type Label, type LabelSizeKey, type TextKey,
} from '@shop/shared';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import 'expo-sqlite/localStorage/install';
import { useDeferredValue, useEffect, useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, View } from 'react-native';
import { parse, SvgAst, type XmlAST } from 'react-native-svg';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Choice } from '@/components/choice';
import { LoadProblem } from '@/components/load-problem';
import { QuantityField, readWhole } from '@/components/quantity-field';
import { Screen } from '@/components/screen';
import { SummaryRow } from '@/components/summary-row';
import { TextField } from '@/components/text-field';
import { isOffline } from '@/lib/is-offline';
import { shareLabelPng, shareLabelsPdf } from '@/lib/label-files';
import { useLanguage } from '@/providers/language';
import { loadBusinessName, loadLabelProducts, searchLabelProducts, type LabelProduct } from '@/screens/labels/queries';
import { radius, space, useColors } from '@/theme';

const SAVED_SIZE = 'labelSize';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/**
 * "id:count,id:count" from the link that opened the screen. Anything malformed is left out. Counts are kept
 * as asked (up to 99,999), so more than the limit shows the limit message instead of quietly losing labels.
 */
function readItems(items: string | undefined): { ids: string[]; copies: Record<string, string> } {
  const copies: Record<string, string> = {};
  for (const part of (items ?? '').split(',')) {
    const [raw, n] = part.split(':');
    const id = raw?.trim().toLowerCase();
    if (!id || !UUID.test(id) || id in copies) continue;
    if (Object.keys(copies).length >= MAX_LABELS) break;
    copies[id] = String(readWhole(n ?? '') ?? 1);
  }
  return { ids: Object.keys(copies), copies };
}

/** react-native-svg draws text exactly as written, so the escaping in the label's SVG is undone first. */
function decodeTexts(node: XmlAST): XmlAST {
  node.children = node.children.map((child) => (typeof child === 'string' ? unescapeXml(child) : decodeTexts(child)));
  return node;
}

/** The label's SVG ready to draw, or nothing if it cannot be read (it is made by labelSvg, so that is a bug). */
function previewAst(svg: string) {
  try {
    return parse(svg, decodeTexts);
  } catch {
    return null;
  }
}

/** Price and barcode labels for the label printer: a PDF with every label, or a PNG of one. */
export function Labels({ items }: { items?: string }) {
  const { t, count } = useLanguage();
  const colors = useColors();
  const [start] = useState(() => readItems(items));
  const [ids, setIds] = useState(start.ids);
  const [copies, setCopies] = useState(start.copies);
  // Items added here come from the search, which already has everything a label needs.
  const [added, setAdded] = useState<Record<string, LabelProduct>>({});
  const [shownId, setShownId] = useState<string | null>(start.ids[0] ?? null);
  const [sizeKey, setSizeKey] = useState<LabelSizeKey>(() => labelSize(localStorage.getItem(SAVED_SIZE)).key);
  const [search, setSearch] = useState('');
  const [tried, setTried] = useState(false);
  const [working, setWorking] = useState<'pdf' | 'png' | null>(null);
  const [problem, setProblem] = useState<TextKey | null>(null);
  const preview = useRef<ComponentRef<typeof View>>(null);
  // Set at once on a tap, before React redraws, so a quick second tap cannot start a second file.
  const busy = useRef(false);
  const open = useRef(true);
  useEffect(
    () => () => {
      open.current = false;
    },
    [],
  );

  // The items in the link are loaded once; adding and removing afterwards needs no internet.
  const products = useQuery({
    queryKey: ['label-products', start.ids],
    queryFn: () => loadLabelProducts(start.ids),
    enabled: start.ids.length > 0,
  });
  const business = useQuery({ queryKey: ['business-name'], queryFn: loadBusinessName });
  const typed = useDeferredValue(search.trim());
  const matches = useQuery({
    queryKey: ['label-search', typed],
    queryFn: () => searchLabelProducts(typed),
    enabled: typed.length >= 2,
  });

  const size = labelSize(sizeKey);
  const known = new Map<string, LabelProduct>((products.data ?? []).map((product) => [product.id, product]));
  for (const product of Object.values(added)) known.set(product.id, product);
  const rows = ids.map((id) => known.get(id)).filter((product) => product !== undefined);
  const loading = start.ids.length > 0 && products.isPending;
  const shown = rows.find((product) => product.id === shownId) ?? rows[0];
  const counts = rows.map((product) => readWhole(copies[product.id] ?? ''));
  const total = counts.reduce<number>((sum, n) => sum + (n ?? 0), 0);
  const missing: TextKey | null =
    rows.length === 0
      ? 'labels.none'
      : counts.some((n) => n === null || n < 1)
        ? 'error.badNumber'
        : total > MAX_LABELS
          ? 'labels.tooMany'
          : null;

  const toLabel = (product: LabelProduct): Label => ({
    name: product.name,
    variant: product.variant,
    sku: product.sku,
    pricePaise: product.price_paise,
    shop: business.data ?? '',
  });

  const ast = shown ? previewAst(labelSvg(toLabel(shown), size)) : null;

  const add = (product: LabelProduct) => {
    setAdded((old) => ({ ...old, [product.id]: product }));
    setIds((old) => (old.includes(product.id) ? old : [...old, product.id]));
    setCopies((old) => ({ ...old, [product.id]: '1' }));
    setShownId(product.id);
    setSearch('');
  };
  const remove = (id: string) => {
    setIds((old) => old.filter((other) => other !== id));
    setCopies(({ [id]: _gone, ...rest }) => rest);
  };
  const chooseSize = (key: LabelSizeKey) => {
    setSizeKey(key);
    localStorage.setItem(SAVED_SIZE, key);
  };

  const run = async (kind: 'pdf' | 'png') => {
    if (busy.current) return;
    setProblem(null);
    if (kind === 'pdf') {
      setTried(true);
      if (missing) return;
    } else if (!shown) {
      setProblem('labels.none');
      return;
    }
    busy.current = true;
    setWorking(kind);
    const stillOpen = () => open.current;
    try {
      const done =
        kind === 'pdf'
          ? await shareLabelsPdf(
              rows.map((product, index) => ({ label: toLabel(product), copies: counts[index] ?? 1 })),
              size,
              t('labels.title'),
              stillOpen,
            )
          : await shareLabelPng(preview, toLabel(shown!), size, t('labels.title'), stillOpen);
      if (!done && open.current) setProblem('labels.unavailable');
    } catch (error) {
      console.warn('Labels: could not make the file', error);
      if (open.current) setProblem('labels.failed');
    } finally {
      busy.current = false;
      if (open.current) setWorking(null);
    }
  };

  // Too many labels shows at once; the other problems only once a file was asked for.
  const message = problem ?? (tried || missing === 'labels.tooMany' ? missing : null);
  const extra = typed.length >= 2 ? (matches.data ?? []).filter((match) => !ids.includes(match.id)) : [];
  const onPhone = Platform.OS !== 'web';
  // The business name is on every label, so files wait until it is loaded.
  const blocked = working !== null || !business.data;

  return (
    <Screen
      title={t('labels.title')}
      subtitle={rows.length > 0 ? count(total, 'labels') : undefined}
      closeLabel={t('common.close')}
      // Opened from a link there is nothing to go back to, so Close goes Home.
      onClose={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      footer={
        <>
          {message && (
            <AppText color="due" accessibilityLiveRegion="assertive">
              {t(message).replace('{n}', String(MAX_LABELS))}
            </AppText>
          )}
          <AppText variant="small" color="textMuted">
            {t(onPhone ? 'labels.hintPhone' : 'labels.hint')}
          </AppText>
          <View style={styles.pair}>
            <View style={styles.half}>
              <Button
                label={t(onPhone ? 'labels.sharePng' : 'labels.png')}
                busy={working === 'png'}
                disabled={blocked}
                onPress={() => void run('png')}
              />
            </View>
            <View style={styles.half}>
              <Button
                look="main"
                label={t(onPhone ? 'labels.sharePdf' : 'labels.pdf')}
                busy={working === 'pdf'}
                disabled={blocked}
                onPress={() => void run('pdf')}
              />
            </View>
          </View>
        </>
      }>
      <Choice
        label={t('labels.size')}
        showLabel
        value={sizeKey}
        onChange={chooseSize}
        options={labelSizes.map((option) => ({
          value: option.key,
          label: t('labels.sizeMm').replace('{w}', String(option.widthMm)).replace('{h}', String(option.heightMm)),
        }))}
      />

      {shown && (
        <View style={[styles.frame, { borderColor: colors.fieldBorder }]}>
          {/* Labels print black on white whatever the phone's theme, so the preview does too. */}
          <View
            ref={preview}
            collapsable={false}
            accessible
            accessibilityLabel={`${[shown.name, shown.variant].filter(Boolean).join(', ')}, ${formatRupees(shown.price_paise)}, ${shown.sku}`}
            style={[styles.paper, { aspectRatio: size.widthMm / size.heightMm }]}>
            <SvgAst ast={ast} override={{ width: '100%', height: '100%' }} />
          </View>
        </View>
      )}

      {business.isError && <LoadProblem error={business.error} onRetry={() => void business.refetch()} />}
      {products.isError && <LoadProblem error={products.error} onRetry={() => void products.refetch()} />}
      {loading && <ActivityIndicator color={colors.primary} accessibilityLabel={t('state.loading')} />}
      {rows.length === 0 && !loading && !products.isError && <AppText color="textMuted">{t('labels.none')}</AppText>}

      {rows.map((product, index) => {
        const title = [product.name, product.variant].filter(Boolean).join(', ');
        const isShown = product.id === shown?.id;
        return (
          <View key={product.id} style={[styles.row, { borderTopColor: colors.line }]}>
            <Pressable
              accessibilityRole="radio"
              accessibilityState={{ checked: isShown }}
              accessibilityLabel={`${title}, ${t(isShown ? 'labels.shown' : 'labels.show')}`}
              onPress={() => setShownId(product.id)}
              style={styles.head}>
              <View style={styles.grow}>
                <AppText variant="row">{title}</AppText>
                <AppText variant="small" color="textMuted">
                  {product.sku}, {formatRupees(product.price_paise)}
                </AppText>
              </View>
              <AppText variant="small" color={isShown ? 'primary' : 'textMuted'}>
                {t(isShown ? 'labels.shown' : 'labels.show')}
              </AppText>
            </Pressable>
            <QuantityField
              item={title}
              value={copies[product.id] ?? ''}
              onChange={(next) => setCopies((old) => ({ ...old, [product.id]: next }))}
              error={tried && !((counts[index] ?? 0) >= 1) ? t('error.badNumber') : null}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${t('labels.remove')}, ${title}`}
              onPress={() => remove(product.id)}
              style={styles.remove}>
              <AppText color="primary">{t('labels.remove')}</AppText>
            </Pressable>
          </View>
        );
      })}

      <View style={[styles.row, { borderTopColor: colors.line }]}>
        <TextField
          label={t('labels.search')}
          value={search}
          onChangeText={setSearch}
          autoCorrect={false}
          autoCapitalize="none"
        />
        {typed.length >= 2 && matches.isPending && (
          <ActivityIndicator color={colors.primary} accessibilityLabel={t('state.loading')} />
        )}
        {typed.length >= 2 && matches.isError && (
          <AppText color="due">{t(isOffline(matches.error) ? 'state.offline' : 'state.failed')}</AppText>
        )}
        {typed.length >= 2 && matches.data && extra.length === 0 && (
          <AppText color="textMuted">{t(matches.data.length === 0 ? 'labels.noMatch' : 'labels.allListed')}</AppText>
        )}
        {extra.map((match) => (
          <SummaryRow
            key={match.id}
            title={[match.name, match.variant].filter(Boolean).join(', ')}
            hint={`${match.sku}, ${formatRupees(match.price_paise)}`}
            value=""
            onPress={() => add(match)}
          />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  pair: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
  frame: { borderWidth: 1, borderRadius: radius.field, overflow: 'hidden' },
  paper: { width: '100%', backgroundColor: '#ffffff' },
  row: { borderTopWidth: 1, paddingTop: space.m, gap: space.s },
  head: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: space.m },
  grow: { flex: 1 },
  remove: { minHeight: 48, minWidth: 48, paddingRight: space.m, justifyContent: 'center', alignSelf: 'flex-start' },
});
