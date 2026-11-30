import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SlideFull } from '@/components/deck-slide';
import { Icon } from '@/components/icons';
import { Body } from '@/components/ui';
import { DECK_SLIDES } from '@/data/deck';
import { LOGO_BLACK } from '@/theme/colors';

/** Full-screen deck for showing a store owner. Always the deck's dark look. */
export default function Present() {
  const insets = useSafeAreaInsets();
  const { i } = useLocalSearchParams<{ i?: string }>();
  const [n, setN] = useState(() => Math.min(Math.max(Number(i) || 0, 0), DECK_SLIDES.length - 1));
  const last = DECK_SLIDES.length - 1;
  const close = () => (router.canGoBack() ? router.back() : router.replace('/rep/deck'));

  const nav = (dir: 'back' | 'next') => {
    const disabled = dir === 'back' ? n === 0 : n === last;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={dir === 'back' ? 'Previous slide' : 'Next slide'}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={() => setN(dir === 'back' ? n - 1 : n + 1)}
        style={{
          flex: 1,
          height: 52,
          borderRadius: 14,
          borderWidth: 1,
          borderColor: '#2E2E2E',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: disabled ? 0.35 : 1,
        }}
      >
        <Icon name={dir} size={22} color="#FBF5EC" strokeWidth={2} />
      </Pressable>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: LOGO_BLACK, paddingTop: insets.top }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: 12,
        }}
      >
        <Body size={13} style={{ color: '#C9D6D4', paddingLeft: 12 }}>
          {n + 1} of {DECK_SLIDES.length}
        </Body>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close the deck"
          onPress={close}
          style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
        >
          <Icon name="close" size={22} color="#FBF5EC" strokeWidth={2} />
        </Pressable>
      </View>
      <ScrollView key={n} contentContainerStyle={{ flexGrow: 1 }}>
        <SlideFull slide={DECK_SLIDES[n]} />
      </ScrollView>
      <View
        style={{
          flexDirection: 'row',
          gap: 12,
          paddingHorizontal: 20,
          paddingTop: 10,
          paddingBottom: insets.bottom + 14,
        }}
      >
        {nav('back')}
        {nav('next')}
      </View>
    </View>
  );
}
