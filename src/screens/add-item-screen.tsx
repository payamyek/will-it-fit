import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Keypad } from '@/components/ui/keypad';
import { MeasurementText } from '@/components/ui/measurement-text';
import { NumericField } from '@/components/ui/numeric-field';
import { ThemedText } from '@/components/themed-text';
import { Colors, Radius, Spacing } from '@/constants/theme';
import type { Item } from '@/core/geometry';
import { parseProductPage, type ExtractedProduct } from '@/core/extraction/parse-product-page';
import { RETAILERS } from '@/core/extraction/retailers';
import { toInches, unitLabel } from '@/core/units/convert';
import { applyKeypadInput, type KeypadKey } from '@/core/units/keypad-input';
import { SAMPLE_ITEMS } from '@/screens/shared/sample-items';
import { useUnits } from '@/state/selectors';

type Tab = 'url' | 'manual';
type ManualField = 'l' | 'd' | 'h';

type AddItemScreenProps = {
  onSubmit: (item: Item, name: string) => void;
  onBack: () => void;
};

export function AddItemScreen({ onSubmit, onBack }: AddItemScreenProps) {
  const units = useUnits();
  const [tab, setTab] = useState<Tab>('url');

  // URL tab
  const [url, setUrl] = useState('');
  const [checking, setChecking] = useState(false);
  const [extraction, setExtraction] = useState<ExtractedProduct | null>(null);
  const [extractionFailed, setExtractionFailed] = useState(false);
  const [selectedSampleId, setSelectedSampleId] = useState<string | null>(null);

  // Manual tab
  const [manual, setManual] = useState<Record<ManualField, string>>({ l: '', d: '', h: '' });
  const [manualFocus, setManualFocus] = useState<ManualField>('l');

  const handleCheckLink = async () => {
    if (!url.trim()) return;
    setChecking(true);
    setExtraction(null);
    setExtractionFailed(false);
    setSelectedSampleId(null);
    const result = await parseProductPage(url.trim());
    setChecking(false);
    if (result) {
      setExtraction(result);
    } else {
      setExtractionFailed(true);
    }
  };

  const handleClearUrl = () => {
    setUrl('');
    setExtraction(null);
    setExtractionFailed(false);
  };

  const handleSelectSample = (id: string) => {
    setSelectedSampleId(id);
    setExtraction(null);
    setExtractionFailed(false);
  };

  const handleManualKeypad = (key: KeypadKey) => {
    setManual((prev) => ({ ...prev, [manualFocus]: applyKeypadInput(prev[manualFocus], key) }));
  };

  const selectedSample = SAMPLE_ITEMS.find((s) => s.id === selectedSampleId) ?? null;
  const urlTabItem = extraction ?? selectedSample;
  const canSubmitUrl = urlTabItem !== null;

  const manualFilled = manual.l.length > 0 && manual.d.length > 0 && manual.h.length > 0;

  const handleSubmit = () => {
    if (tab === 'url' && urlTabItem) {
      onSubmit(urlTabItem.item, urlTabItem.name);
      return;
    }
    if (tab === 'manual' && manualFilled) {
      const item: Item = {
        l: toInches(parseFloat(manual.l), units),
        d: toInches(parseFloat(manual.d), units),
        h: toInches(parseFloat(manual.h), units),
      };
      onSubmit(item, 'Custom item');
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Pressable onPress={onBack} hitSlop={8} style={styles.backLink}>
          <ThemedText type="body" themeColor="terracotta">
            ← Back
          </ThemedText>
        </Pressable>

        <ThemedText type="screenTitle">What are you buying?</ThemedText>

        <View style={styles.tabRow}>
          <Pressable onPress={() => setTab('url')} style={[styles.tab, tab === 'url' && styles.tabActive]}>
            <ThemedText type="rowTitle" themeColor={tab === 'url' ? 'ivory' : 'faint'}>
              Paste a link
            </ThemedText>
          </Pressable>
          <Pressable onPress={() => setTab('manual')} style={[styles.tab, tab === 'manual' && styles.tabActive]}>
            <ThemedText type="rowTitle" themeColor={tab === 'manual' ? 'ivory' : 'faint'}>
              Enter dimensions
            </ThemedText>
          </Pressable>
        </View>

        {tab === 'url' ? (
          <View style={styles.tabContent}>
            <View style={styles.urlRow}>
              <TextInput
                value={url}
                onChangeText={setUrl}
                placeholder="paste a product page URL"
                placeholderTextColor={Colors.faint}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
                style={styles.urlInput}
              />
              {url.length > 0 && (
                <Pressable onPress={handleClearUrl} hitSlop={8} style={styles.urlAction}>
                  <ThemedText type="caption" themeColor="terracotta">
                    Clear
                  </ThemedText>
                </Pressable>
              )}
            </View>
            <Button label={checking ? 'Checking…' : 'Check this link'} onPress={handleCheckLink} disabled={checking || !url.trim()} variant="outline" />

            {checking && <ActivityIndicator color={Colors.terracotta} />}

            {extraction && (
              <Card variant="surface" style={styles.extractionCard}>
                <MeasurementText size="eyebrow" themeColor="faint">
                  PULLED FROM THE PRODUCT PAGE
                </MeasurementText>
                <ThemedText type="rowTitle">{extraction.name}</ThemedText>
                {(extraction.retailer || extraction.price) && (
                  <ThemedText type="caption" themeColor="muted">
                    {[extraction.retailer, extraction.price].filter(Boolean).join(' · ')}
                  </ThemedText>
                )}
                <View style={styles.dimsRow}>
                  <DimReadout label="LENGTH" value={extraction.item.l} units={units} />
                  <DimReadout label="DEPTH" value={extraction.item.d} units={units} />
                  <DimReadout label="HEIGHT" value={extraction.item.h} units={units} />
                </View>
              </Card>
            )}

            {extractionFailed && (
              <ThemedText type="caption" themeColor="muted">
                Could not read this page. Pick a sample item below, or switch to Enter dimensions.
              </ThemedText>
            )}

            <ThemedText type="caption" themeColor="faint">
              We recognize {RETAILERS.length} retailers, including{' '}
              {RETAILERS.slice(0, 3)
                .map((r) => r.name)
                .join(', ')}
              , and can usually read structured product data straight off their pages — most other pages will need
              manual entry.
            </ThemedText>

            <View style={styles.sampleList}>
              {SAMPLE_ITEMS.map((sample) => {
                const selected = sample.id === selectedSampleId;
                return (
                  <Pressable
                    key={sample.id}
                    onPress={() => handleSelectSample(sample.id)}
                    style={[styles.sampleRow, selected && styles.sampleRowSelected]}>
                    <View style={styles.sampleText}>
                      <ThemedText type="rowTitle">{sample.name}</ThemedText>
                      <ThemedText type="caption" themeColor="muted">
                        {sample.retailer} · {sample.price}
                      </ThemedText>
                    </View>
                    <MeasurementText size="inline" themeColor="terracotta">
                      {sample.item.l} × {sample.item.d} × {sample.item.h}
                    </MeasurementText>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : (
          <View style={styles.tabContent}>
            <View style={styles.manualGrid}>
              <NumericField
                label="Length"
                value={manual.l}
                unit={unitLabel(units)}
                focused={manualFocus === 'l'}
                onPress={() => setManualFocus('l')}
              />
              <NumericField
                label="Depth"
                value={manual.d}
                unit={unitLabel(units)}
                focused={manualFocus === 'd'}
                onPress={() => setManualFocus('d')}
              />
              <NumericField
                label="Height"
                value={manual.h}
                unit={unitLabel(units)}
                focused={manualFocus === 'h'}
                onPress={() => setManualFocus('h')}
              />
            </View>
            <ThemedText type="caption" themeColor="muted">
              Depth is the number that usually decides it, not width.
            </ThemedText>
            <Keypad onPress={handleManualKeypad} />
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <Button
          label={
            tab === 'url'
              ? canSubmitUrl
                ? 'Check this item'
                : 'Pick or paste an item first'
              : manualFilled
                ? 'Check this item'
                : 'Enter length, depth, and height'
          }
          disabled={tab === 'url' ? !canSubmitUrl : !manualFilled}
          onPress={handleSubmit}
        />
      </View>
    </SafeAreaView>
  );
}

function DimReadout({ label, value, units }: { label: string; value: number; units: ReturnType<typeof useUnits> }) {
  return (
    <View style={styles.dim}>
      <MeasurementText size="eyebrow" themeColor="faint">
        {label}
      </MeasurementText>
      <MeasurementText size="large" themeColor="ivory">
        {units === 'cm' ? Math.round(value * 2.54) : value.toFixed(1)}
      </MeasurementText>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  content: {
    padding: Spacing.s24,
    gap: Spacing.s16,
  },
  backLink: {
    minHeight: 44,
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  tabRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: Colors.ruleStrong,
  },
  tab: {
    paddingVertical: Spacing.s12,
    marginRight: Spacing.s24,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    minHeight: 44,
    justifyContent: 'center',
  },
  tabActive: {
    borderBottomColor: Colors.terracotta,
  },
  tabContent: {
    gap: Spacing.s14,
  },
  urlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.ruleStrong,
    borderRadius: Radius,
    paddingHorizontal: Spacing.s12,
    minHeight: 44,
  },
  urlInput: {
    flex: 1,
    color: Colors.ivory,
    paddingVertical: Spacing.s10,
  },
  urlAction: {
    minHeight: 44,
    justifyContent: 'center',
    paddingLeft: Spacing.s8,
  },
  extractionCard: {
    gap: Spacing.s6,
  },
  dimsRow: {
    flexDirection: 'row',
    gap: Spacing.s20,
    marginTop: Spacing.s6,
  },
  dim: {
    gap: Spacing.s4,
  },
  sampleList: {
    gap: Spacing.s8,
  },
  sampleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.rule,
    borderRadius: Radius,
    padding: Spacing.s12,
    minHeight: 44,
  },
  sampleRowSelected: {
    borderColor: Colors.terracotta,
    backgroundColor: Colors.terracottaTint,
  },
  sampleText: {
    gap: 2,
  },
  manualGrid: {
    flexDirection: 'row',
    gap: Spacing.s10,
  },
  footer: {
    padding: Spacing.s24,
    borderTopWidth: 1,
    borderTopColor: Colors.rule,
  },
});
