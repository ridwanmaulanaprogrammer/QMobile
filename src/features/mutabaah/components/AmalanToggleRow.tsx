import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { StyleSheet, Switch, View } from 'react-native';

import { homePalette } from '@/features/home/homePalette';
import { AppText } from '@/shared/components/AppText';

type AmalanToggleRowProps = {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
  ionIcon?: keyof typeof Ionicons.glyphMap;
  mcIcon?: keyof typeof MaterialCommunityIcons.glyphMap;
  disabled?: boolean;
};

export function AmalanToggleRow({
  label,
  value,
  onChange,
  ionIcon,
  mcIcon,
  disabled,
}: AmalanToggleRowProps) {
  return (
    <View style={[styles.row, value && styles.rowActive, disabled && styles.rowDisabled]}>
      <View style={[styles.icon, value && styles.iconActive]}>
        {mcIcon ? (
          <MaterialCommunityIcons
            color={value ? '#FFFFFF' : homePalette.brand}
            name={mcIcon}
            size={16}
          />
        ) : (
          <Ionicons
            color={value ? '#FFFFFF' : homePalette.brand}
            name={ionIcon ?? 'checkmark-circle-outline'}
            size={16}
          />
        )}
      </View>
      <AppText style={styles.label}>{label}</AppText>
      <AppText style={[styles.status, value ? styles.statusYes : styles.statusNo]}>
        {value ? 'YA' : 'TIDAK'}
      </AppText>
      <Switch
        disabled={disabled}
        ios_backgroundColor="#E5E7EB"
        onValueChange={onChange}
        style={styles.switch}
        thumbColor="#FFFFFF"
        trackColor={{ false: '#E5E7EB', true: homePalette.brand }}
        value={value}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#EEF1F3',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  rowActive: {
    borderColor: '#B7E0DA',
    backgroundColor: '#F2FAF8',
  },
  rowDisabled: {
    opacity: 0.6,
  },
  icon: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 9,
    backgroundColor: homePalette.brandTint,
  },
  iconActive: {
    backgroundColor: homePalette.brand,
  },
  label: {
    flex: 1,
    color: homePalette.ink,
    fontSize: 12.5,
    fontWeight: '700',
  },
  status: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  statusYes: {
    color: homePalette.brand,
  },
  statusNo: {
    color: '#98A2AB',
  },
  switch: {
    transform: [{ scaleX: 0.85 }, { scaleY: 0.85 }],
  },
});
