import { Image } from 'expo-image';
import { Text, View } from 'react-native';

import { Logo } from '@/components/ui';
import type { DeckSlide as Slide } from '@/data/deck';
import { BEEF_PHOTO, CHIMICHURRI_PHOTO, TRAY_PHOTO } from '@/data/products';
import { fonts, LOGO_BLACK } from '@/theme/colors';

// Slides always use the deck's own dark look (logo on black), whatever the app theme.
const INK = '#FBF5EC';
const GOLD = '#E2BE6E';
const TEAL = '#2EB8C4';
const MUTED = '#C9D6D4';
const CARD = '#161616';

const PHOTOS = { tray: TRAY_PHOTO, beef: BEEF_PHOTO, chimichurri: CHIMICHURRI_PHOTO };

/** The cover as drawn in the Deck mockup: logo and two lines on the left, tray photo right. */
function Cover({ slide, height }: { slide: Slide; height: number }) {
  const s = height / 196;
  return (
    <View style={{ flex: 1, flexDirection: 'row' }}>
      <View style={{ flex: 1, padding: 14 * s, justifyContent: 'space-between' }}>
        <Logo size={86 * s} radius={0} />
        <View>
          <Text
            style={{ fontFamily: fonts.heading, fontSize: 17 * s, lineHeight: 21 * s, color: INK }}
          >
            {slide.heading}
          </Text>
          <Text style={{ fontFamily: fonts.script, fontSize: 19 * s, color: GOLD }}>
            Made to be shared.
          </Text>
        </View>
      </View>
      <Image
        source={TRAY_PHOTO}
        accessibilityLabel="Tray of baked empanadas"
        contentFit="cover"
        style={{ width: 140 * s, height: '100%' }}
      />
    </View>
  );
}

/** Small 16:9 preview: eyebrow, heading and the item names. */
export function SlidePreview({ slide, height }: { slide: Slide; height: number }) {
  if (slide.id === 'cover') return <Cover slide={slide} height={height} />;
  const s = height / 196;
  return (
    <View style={{ flex: 1, padding: 16 * s, gap: 8 * s }}>
      <Text
        style={{
          fontFamily: fonts.label,
          fontSize: 9 * s,
          letterSpacing: 1.4,
          color: GOLD,
          textTransform: 'uppercase',
        }}
      >
        {slide.eyebrow}
      </Text>
      <Text
        numberOfLines={2}
        style={{ fontFamily: fonts.headingHeavy, fontSize: 19 * s, lineHeight: 23 * s, color: INK }}
      >
        {slide.heading}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 * s }}>
        {(slide.items ?? []).slice(0, 6).map((it) => (
          <View
            key={it.title}
            style={{
              paddingHorizontal: 8 * s,
              paddingVertical: 4 * s,
              borderRadius: 8 * s,
              backgroundColor: CARD,
            }}
          >
            <Text
              numberOfLines={1}
              style={{ fontFamily: fonts.semibold, fontSize: 11 * s, color: INK }}
            >
              {it.title}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

/** A full-screen slide for presenting on the phone, laid out top to bottom. */
export function SlideFull({ slide }: { slide: Slide }) {
  const photo = slide.photo ? PHOTOS[slide.photo] : null;
  const isCover = slide.id === 'cover';
  return (
    <View style={{ flex: 1, backgroundColor: LOGO_BLACK, padding: 24, gap: 16 }}>
      {isCover || slide.id === 'closing' ? <Logo size={isCover ? 120 : 72} radius={0} /> : null}
      <Text
        style={{
          fontFamily: fonts.label,
          fontSize: 12,
          letterSpacing: 1.7,
          color: GOLD,
          textTransform: 'uppercase',
        }}
      >
        {slide.eyebrow}
      </Text>
      <Text
        style={{
          fontFamily: fonts.headingHeavy,
          fontSize: isCover ? 34 : 28,
          lineHeight: isCover ? 40 : 34,
          color: INK,
        }}
      >
        {slide.heading}
      </Text>
      {isCover ? (
        <Text style={{ fontFamily: fonts.script, fontSize: 30, color: GOLD }}>
          Made to be shared.
        </Text>
      ) : null}
      {slide.intro ? (
        <Text style={{ fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: MUTED }}>
          {slide.intro}
        </Text>
      ) : null}
      {photo ? (
        <Image
          source={photo}
          accessibilityLabel={
            slide.photo === 'chimichurri' ? 'Chimichurri jars' : 'Nono José empanadas'
          }
          contentFit="cover"
          style={{ width: '100%', height: isCover ? 220 : 150, borderRadius: 14 }}
        />
      ) : null}
      <View style={{ gap: 10 }}>
        {(slide.items ?? []).map((it) => (
          <View
            key={it.title}
            style={{ padding: 14, borderRadius: 14, backgroundColor: CARD, gap: 3 }}
          >
            {it.label ? (
              <Text
                style={{
                  fontFamily: fonts.label,
                  fontSize: 10,
                  letterSpacing: 1.4,
                  color: TEAL,
                  textTransform: 'uppercase',
                }}
              >
                {it.label}
              </Text>
            ) : null}
            <Text style={{ fontFamily: fonts.bold, fontSize: 17, color: INK }}>{it.title}</Text>
            {it.body ? (
              <Text style={{ fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: MUTED }}>
                {it.body}
              </Text>
            ) : null}
          </View>
        ))}
      </View>
      {slide.note ? (
        <Text style={{ fontFamily: fonts.medium, fontSize: 14, lineHeight: 20, color: GOLD }}>
          {slide.note}
        </Text>
      ) : null}
    </View>
  );
}
