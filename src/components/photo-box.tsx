import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/icons';
import { Body } from '@/components/ui';
import { useTheme } from '@/theme';

async function pick(from: 'camera' | 'library'): Promise<string | null> {
  if (from === 'camera') {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) return null;
  }
  const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.7 };
  const res =
    from === 'camera'
      ? await ImagePicker.launchCameraAsync(opts)
      : await ImagePicker.launchImageLibraryAsync(opts);
  return res.canceled ? null : (res.assets[0]?.uri ?? null);
}

/** Dashed "Take a photo" box from the sign-up mockup, with "Choose from photos instead". */
export function PhotoBox({
  what,
  hint,
  uri,
  onChange,
  testID,
}: {
  what: string;
  hint: string;
  uri: string | null;
  onChange: (uri: string) => void;
  testID?: string;
}) {
  const { c, radius } = useTheme();
  const take = async (from: 'camera' | 'library') => {
    const u = await pick(from);
    if (u) onChange(u);
  };
  return (
    <View style={{ gap: 10 }}>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={uri ? `Retake the photo of the ${what}` : `Take a photo of the ${what}`}
        onPress={() => take('camera')}
        style={{
          height: 210,
          borderRadius: 18,
          borderWidth: 2,
          borderStyle: uri ? 'solid' : 'dashed',
          borderColor: c.accent,
          backgroundColor: c.card,
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          overflow: 'hidden',
        }}
      >
        {uri ? (
          <>
            <Image
              source={{ uri }}
              contentFit="cover"
              accessibilityLabel={`Photo of the ${what}`}
              style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
            />
            <View
              style={{
                position: 'absolute',
                bottom: 10,
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 20,
                backgroundColor: c.card,
                flexDirection: 'row',
                gap: 6,
                alignItems: 'center',
              }}
            >
              <Icon name="check" size={16} color={c.ok} strokeWidth={2.4} />
              <Body weight="semibold" size={13}>
                Photo added · tap to retake
              </Body>
            </View>
          </>
        ) : (
          <>
            <Icon name="camera" size={40} color={c.accent} strokeWidth={1.6} />
            <Body weight="bold" size={16} style={{ color: c.accent }}>
              Take a photo of the {what}
            </Body>
            <Body muted size={13}>
              {hint}
            </Body>
          </>
        )}
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={() => take('library')}
        style={{
          height: 44,
          borderRadius: radius.sm,
          borderWidth: 1,
          borderColor: c.line,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Body weight="semibold" size={14}>
          Choose from photos instead
        </Body>
      </Pressable>
    </View>
  );
}
