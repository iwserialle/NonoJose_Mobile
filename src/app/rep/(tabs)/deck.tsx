import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SlidePreview } from '@/components/deck-slide';
import { Icon } from '@/components/icons';
import { Body, Button, Card, Field, Heading } from '@/components/ui';
import { DECK_SLIDES } from '@/data/deck';
import { LOGO_BLACK } from '@/theme/colors';
import { useTheme } from '@/theme';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Rep Deck: flip through the sales deck, present it full screen, or email it to a store. */
export default function RepDeck() {
  const { c, radius } = useTheme();
  const insets = useSafeAreaInsets();
  const [i, setI] = useState(0);
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState<string | null>(null);
  const slide = DECK_SLIDES[i];
  const last = DECK_SLIDES.length - 1;

  const arrow = (dir: 'back' | 'next') => {
    const disabled = dir === 'back' ? i === 0 : i === last;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={dir === 'back' ? 'Previous slide' : 'Next slide'}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={() => setI(dir === 'back' ? i - 1 : i + 1)}
        style={{
          width: 44,
          height: 44,
          borderRadius: 22,
          borderWidth: 1,
          borderColor: c.line,
          backgroundColor: c.card,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: disabled ? 0.4 : 1,
        }}
      >
        <Icon name={dir} size={20} color={c.text} strokeWidth={2} />
      </Pressable>
    );
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.background }}
      contentContainerStyle={{
        paddingTop: insets.top + 8,
        paddingHorizontal: 20,
        paddingBottom: 24,
        gap: 14,
      }}
    >
      <View>
        <Heading size={26}>Sales deck</Heading>
        <Body muted size={13}>
          Wholesale pitch · {DECK_SLIDES.length} slides
        </Body>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Slide ${i + 1}, ${slide.name}. Present full screen`}
        onPress={() => router.push({ pathname: '/rep/present', params: { i: String(i) } })}
        style={{
          height: 196,
          borderRadius: radius.lg,
          overflow: 'hidden',
          backgroundColor: LOGO_BLACK,
          borderWidth: 1,
          borderColor: c.line,
        }}
      >
        <SlidePreview slide={slide} height={196} />
      </Pressable>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        {arrow('back')}
        <Body weight="semibold" size={14} testID="slide-count">
          {i + 1} of {DECK_SLIDES.length} · {slide.name}
        </Body>
        {arrow('next')}
      </View>
      <Button
        title="Present full screen"
        onPress={() => router.push({ pathname: '/rep/present', params: { i: String(i) } })}
      />
      <Card style={{ padding: 16, gap: 10 }}>
        <Body weight="bold">Email the deck to a store</Body>
        <Field
          label="Store email"
          placeholder="owner@store.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          value={email}
          onChangeText={(t) => {
            setEmail(t);
            setSent(null);
          }}
        />
        <Button
          variant="outline"
          title="Send PDF"
          disabled={!EMAIL.test(email.trim())}
          onPress={() => setSent(email.trim())}
          style={{ minHeight: 48 }}
        />
        {sent ? (
          <Body size={13} style={{ color: c.ok }}>
            Ready to send to {sent}. Emailing starts when accounts are live; nothing was sent from
            this sample.
          </Body>
        ) : null}
      </Card>
      <Body muted size={13} style={{ lineHeight: 19 }}>
        The last slide has a QR code to download the app. Bring a sample box to every visit.
      </Body>
    </ScrollView>
  );
}
