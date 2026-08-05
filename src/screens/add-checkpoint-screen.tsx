import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { ChipPicker } from '@/components/ui/segmented-control';
import { Keypad } from '@/components/ui/keypad';
import { MeasurementText } from '@/components/ui/measurement-text';
import { NumericField } from '@/components/ui/numeric-field';
import { ThemedText } from '@/components/themed-text';
import { Colors, Spacing } from '@/constants/theme';
import type { SavedCheckpoint } from '@/core/models/home-profile';
import { generateId } from '@/core/models/id';
import { toInches, unitLabel } from '@/core/units/convert';
import { applyKeypadInput, type KeypadKey } from '@/core/units/keypad-input';
import { useActiveProfile, useUnits } from '@/state/selectors';
import { useAppStore } from '@/state/app-store';

type CheckpointKind = 'door' | 'corner' | 'car';
/** The design shows a 4th kind, Stairwell, but no geometry formula exists for it yet — it ships disabled. */
type PickerKind = CheckpointKind | 'stair';

type FieldDef = { key: string; label: string };

const KIND_LABEL: Record<CheckpointKind, string> = {
  door: 'Doorway',
  corner: 'Hallway corner',
  car: 'Elevator',
};

const KIND_FIELDS: Record<CheckpointKind, FieldDef[]> = {
  door: [
    { key: 'w', label: 'Clear width' },
    { key: 'ht', label: 'Clear height' },
  ],
  corner: [
    { key: 'w1', label: 'Corridor A' },
    { key: 'w2', label: 'Corridor B' },
  ],
  // Elevator needs all four numbers the geometry engine's CarCheckpoint
  // requires (car width, depth, ceiling, door width) — HANDOFF.md's mockup
  // only shows "Car depth" + "Door width" (2 fields), which the prototype
  // never actually wires into a real car object. A real verdict needs all
  // four, so this deliberately grows past the 2-field grid for this kind.
  car: [
    { key: 'w', label: 'Car width' },
    { key: 'dp', label: 'Car depth' },
    { key: 'ceil', label: 'Ceiling height' },
    { key: 'doorW', label: 'Door width' },
  ],
};

const KIND_HINT: Record<CheckpointKind, string> = {
  door: 'MEASURE INSIDE THE TRIM',
  corner: 'BOTH CORRIDOR WIDTHS',
  car: 'CAR AND DOOR BOTH MATTER',
};

function checkpointToFields(cp: SavedCheckpoint, kind: CheckpointKind, units: ReturnType<typeof useUnits>): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const { key } of KIND_FIELDS[kind]) {
    const raw = (cp as unknown as Record<string, number>)[key];
    if (typeof raw === 'number') {
      const display = units === 'cm' ? raw * 2.54 : raw;
      fields[key] = String(Math.round(display * 10) / 10);
    }
  }
  return fields;
}

type AddCheckpointScreenProps = {
  editingCheckpoint?: SavedCheckpoint;
  onDone: () => void;
  onBack: () => void;
};

export function AddCheckpointScreen({ editingCheckpoint, onDone, onBack }: AddCheckpointScreenProps) {
  const units = useUnits();
  const activeProfile = useActiveProfile();
  const upsertHomeProfile = useAppStore((s) => s.upsertHomeProfile);

  const initialKind: CheckpointKind = (editingCheckpoint?.kind as CheckpointKind) ?? 'door';
  const [kind, setKind] = useState<CheckpointKind>(initialKind);
  const [fields, setFields] = useState<Record<string, string>>(() =>
    editingCheckpoint ? checkpointToFields(editingCheckpoint, initialKind, units) : {},
  );
  const [focusedKey, setFocusedKey] = useState<string>(KIND_FIELDS[initialKind][0].key);

  const fieldDefs = KIND_FIELDS[kind];
  const allFilled = fieldDefs.every((f) => (fields[f.key] ?? '').length > 0);

  const handleKindChange = (nextKind: PickerKind) => {
    if (nextKind === 'stair') return;
    setKind(nextKind);
    setFields({});
    setFocusedKey(KIND_FIELDS[nextKind][0].key);
  };

  const handleKeypadPress = (key: KeypadKey) => {
    setFields((prev) => ({ ...prev, [focusedKey]: applyKeypadInput(prev[focusedKey] ?? '', key) }));
  };

  const missingCountLabel = useMemo(() => {
    const missing = fieldDefs.filter((f) => !(fields[f.key] ?? '').length).length;
    if (missing === 0) return 'Save checkpoint';
    return fieldDefs.length > 2 ? 'Enter all four measurements' : 'Enter both measurements';
  }, [fieldDefs, fields]);

  const handleSave = () => {
    if (!allFilled) return;

    const numeric: Record<string, number> = {};
    for (const { key } of fieldDefs) {
      numeric[key] = toInches(parseFloat(fields[key]), units);
    }

    const name = editingCheckpoint?.name ?? KIND_LABEL[kind];
    const order = editingCheckpoint?.order ?? (activeProfile?.checkpoints.length ?? 0);
    const id = editingCheckpoint?.id ?? generateId('cp');

    const checkpoint = { id, name, order, kind, ...numeric } as SavedCheckpoint;

    const now = new Date().toISOString();
    const base = activeProfile ?? {
      id: generateId('profile'),
      name: 'My Home',
      checkpoints: [] as SavedCheckpoint[],
      createdAt: now,
      updatedAt: now,
    };

    const exists = base.checkpoints.some((c) => c.id === id);
    const checkpoints = exists ? base.checkpoints.map((c) => (c.id === id ? checkpoint : c)) : [...base.checkpoints, checkpoint];

    upsertHomeProfile({ ...base, checkpoints, updatedAt: now });
    onDone();
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Pressable onPress={onBack} hitSlop={8} style={styles.backLink}>
          <ThemedText type="body" themeColor="terracotta">
            ← Home
          </ThemedText>
        </Pressable>

        <ThemedText type="screenTitle">{editingCheckpoint ? 'Edit checkpoint' : 'New checkpoint'}</ThemedText>

        <MeasurementText size="eyebrow" themeColor="faint" style={styles.sectionEyebrow}>
          WHAT IS IT
        </MeasurementText>
        <ChipPicker<PickerKind>
          options={[
            { value: 'door', label: 'Doorway' },
            { value: 'corner', label: 'Hallway corner' },
            { value: 'stair', label: 'Stairwell', disabled: true },
            { value: 'car', label: 'Elevator' },
          ]}
          value={kind}
          onChange={handleKindChange}
        />

        <MeasurementText size="eyebrow" themeColor="faint" style={styles.sectionEyebrow}>
          {KIND_HINT[kind]}
        </MeasurementText>
        <View style={styles.fieldGrid}>
          {fieldDefs.map((f) => (
            <View key={f.key} style={styles.fieldSlot}>
              <NumericField
                label={f.label}
                value={fields[f.key] ?? ''}
                unit={unitLabel(units)}
                focused={focusedKey === f.key}
                onPress={() => setFocusedKey(f.key)}
              />
            </View>
          ))}
        </View>

        <Keypad onPress={handleKeypadPress} />
      </ScrollView>

      <View style={styles.footer}>
        <Button label={missingCountLabel} onPress={handleSave} disabled={!allFilled} />
      </View>
    </SafeAreaView>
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
  sectionEyebrow: {
    marginTop: Spacing.s6,
  },
  fieldGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.s12,
  },
  fieldSlot: {
    width: '47%',
    flexGrow: 1,
  },
  footer: {
    padding: Spacing.s24,
    borderTopWidth: 1,
    borderTopColor: Colors.rule,
  },
});
