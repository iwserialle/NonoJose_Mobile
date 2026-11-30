import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { Icon } from '@/components/icons';
import { PhotoBox } from '@/components/photo-box';
import { BackHeader, BottomBar } from '@/components/screen';
import { SignaturePad } from '@/components/signature-pad';
import { Body, Button, Card, Field, Heading } from '@/components/ui';
import { AGREEMENTS, REP_AREA } from '@/data/rep';
import { useRep } from '@/state/rep';
import { useTheme } from '@/theme';

/** Back to My stores without stacking a second copy of the tabs. */
const leave = () => (router.canGoBack() ? router.back() : router.replace('/rep'));

const STEPS = ['Store info', 'Owner', "Seller's permit", "Driver's license", 'Sign'];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Rep: sign up a store in 5 steps. Store, owner, permit photo, license photo, agreements + signature. */
export default function SignUpStore() {
  const { c, radius } = useTheme();
  const { addStore } = useRep();
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [drawing, setDrawing] = useState(false);
  const [f, setF] = useState({
    name: '',
    address: '',
    city: '',
    phone: '',
    ownerName: '',
    ownerEmail: '',
    ownerPhone: '',
    permitNumber: '',
    signedName: '',
  });
  const [permitPhoto, setPermitPhoto] = useState<string | null>(null);
  const [licensePhoto, setLicensePhoto] = useState<string | null>(null);
  const [agreed, setAgreed] = useState<string[]>([]);
  const [reading, setReading] = useState<string | null>(null);
  const [signature, setSignature] = useState<string[]>([]);

  const set = (k: keyof typeof f) => (v: string) => setF((x) => ({ ...x, [k]: v }));
  const field = (k: keyof typeof f, label: string, more: object = {}) => (
    <Field label={label} value={f[k]} onChangeText={set(k)} testID={`field-${k}`} {...more} />
  );

  const ok = [
    f.name.trim() !== '' && f.city.trim() !== '',
    f.ownerName.trim() !== '' && EMAIL.test(f.ownerEmail.trim()),
    !!permitPhoto && f.permitNumber.trim() !== '',
    !!licensePhoto,
    agreed.length === AGREEMENTS.length && f.signedName.trim() !== '' && signature.length > 0,
  ][step];
  const missing = [
    'Add the store name and city to continue.',
    "Add the owner's name and a valid email to continue.",
    'Add a photo of the permit and the permit number to continue.',
    "Add a photo of the owner's driver's license to continue.",
    'Check each agreement, type the owner’s name and sign to finish.',
  ][step];

  const back = () => (step > 0 ? setStep(step - 1) : leave());
  const next = () => {
    if (step === 1 && !f.signedName) set('signedName')(f.ownerName);
    if (step < 4) return setStep(step + 1);
    addStore({
      name: f.name.trim(),
      city: f.city.trim(),
      ownerName: f.ownerName.trim(),
      ownerEmail: f.ownerEmail.trim(),
    });
    setDone(true);
  };

  if (done) {
    return (
      <View style={{ flex: 1, backgroundColor: c.background }}>
        <BackHeader title="Store signed up" backLabel="Back to my stores" onBack={leave} />
        <View style={{ paddingHorizontal: 20, gap: 14 }}>
          <Card style={{ padding: 20, gap: 10, alignItems: 'center', borderRadius: 18 }}>
            <View
              style={{
                width: 56,
                height: 56,
                borderRadius: 28,
                backgroundColor: c.accent,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="check" size={30} color={c.background} strokeWidth={3} />
            </View>
            <Heading size={22} style={{ textAlign: 'center' }}>
              {f.name.trim()} is signed up
            </Heading>
            <Body muted size={14} style={{ textAlign: 'center', lineHeight: 20 }}>
              When accounts are live, {f.ownerName.trim()} gets an email invite at{' '}
              {f.ownerEmail.trim()} to set up the store login. The permit, license and signed
              agreements go to Nono José for review.
            </Body>
          </Card>
          <Body muted size={12}>
            Sample data: nothing was uploaded or emailed.
          </Body>
          <Button title="Back to my stores" onPress={leave} />
          <Button
            variant="outline"
            title="Sign up another store"
            onPress={() => router.replace('/rep/signup')}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <BackHeader
        title="New store"
        sub={`Step ${step + 1} of 5 · ${f.name.trim() || 'New store'}`}
        backLabel={step ? 'Previous step' : 'Back to my stores'}
        onBack={back}
      />
      <View style={{ paddingHorizontal: 20, paddingBottom: 12, flexDirection: 'row', gap: 6 }}>
        {STEPS.map((label, i) => (
          <View key={label} style={{ flex: 1, gap: 6 }}>
            <View
              style={{
                height: 6,
                borderRadius: 3,
                backgroundColor: i < step ? c.accent : i === step ? c.button : c.line,
              }}
            />
            <Body
              weight="semibold"
              size={10}
              style={{ lineHeight: 12, color: i === step ? c.text : c.muted }}
            >
              {label}
            </Body>
          </View>
        ))}
      </View>

      <ScrollView
        scrollEnabled={!drawing}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 20, gap: 14 }}
      >
        <Heading size={21}>{STEPS[step]}</Heading>

        {step === 0 ? (
          <>
            {field('name', 'Store name')}
            {field('address', 'Street address', { autoComplete: 'street-address' })}
            {field('city', 'City')}
            {field('phone', 'Store phone', { keyboardType: 'phone-pad' })}
            <Card tone="card2" style={{ padding: 14, borderRadius: radius.md }}>
              <Body size={13} style={{ lineHeight: 19 }}>
                The store joins your {REP_AREA} area, so its delivery day is your route day. The
                office can change the area later.
              </Body>
            </Card>
          </>
        ) : null}

        {step === 1 ? (
          <>
            {field('ownerName', "Owner's full name", { autoComplete: 'name' })}
            {field('ownerEmail', "Owner's email", {
              keyboardType: 'email-address',
              autoCapitalize: 'none',
              autoCorrect: false,
            })}
            {field('ownerPhone', "Owner's mobile", { keyboardType: 'phone-pad' })}
            <Card tone="card2" style={{ padding: 14, borderRadius: radius.md }}>
              <Body size={13} style={{ lineHeight: 19 }}>
                The store login invite goes to this email.
              </Body>
            </Card>
          </>
        ) : null}

        {step === 2 ? (
          <>
            <PhotoBox
              testID="photo-permit"
              what="permit"
              hint="Lay it flat, all four corners showing"
              uri={permitPhoto}
              onChange={setPermitPhoto}
            />
            {field('permitNumber', 'Permit number', { placeholder: 'e.g. 123-456789' })}
            <Card tone="card2" style={{ padding: 14, borderRadius: radius.md }}>
              <Body size={13} style={{ lineHeight: 19 }}>
                Next: owner’s driver’s license photo, then the store signs the agreements with a
                finger signature.
              </Body>
            </Card>
          </>
        ) : null}

        {step === 3 ? (
          <>
            <PhotoBox
              testID="photo-license"
              what="license"
              hint="Front side, name and photo readable"
              uri={licensePhoto}
              onChange={setLicensePhoto}
            />
            <Card tone="card2" style={{ padding: 14, borderRadius: radius.md }}>
              <Body size={13} style={{ lineHeight: 19 }}>
                Next: the owner reads and signs the agreements.
              </Body>
            </Card>
          </>
        ) : null}

        {step === 4 ? (
          <>
            <Card style={{ overflow: 'hidden' }}>
              {AGREEMENTS.map((d, i) => {
                const on = agreed.includes(d);
                return (
                  <View key={d} style={{ borderTopWidth: i ? 1 : 0, borderTopColor: c.line }}>
                    <View
                      style={{
                        minHeight: 50,
                        paddingHorizontal: 14,
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 12,
                      }}
                    >
                      <Pressable
                        testID={`agree-${i}`}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: on }}
                        accessibilityLabel={d}
                        onPress={() =>
                          setAgreed(on ? agreed.filter((x) => x !== d) : [...agreed, d])
                        }
                        style={{
                          flex: 1,
                          minHeight: 50,
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: 12,
                        }}
                      >
                        <View
                          style={{
                            width: 22,
                            height: 22,
                            borderRadius: 6,
                            borderWidth: 2,
                            borderColor: on ? c.accent : c.muted,
                            backgroundColor: on ? c.accent : 'transparent',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          {on ? (
                            <Icon name="check" size={14} color={c.background} strokeWidth={3} />
                          ) : null}
                        </View>
                        <Body weight="semibold" size={14} style={{ flex: 1 }}>
                          {d}
                        </Body>
                      </Pressable>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Read ${d}`}
                        onPress={() => setReading(reading === d ? null : d)}
                        style={{ minHeight: 44, justifyContent: 'center' }}
                      >
                        <Body size={13} style={{ color: c.accent }}>
                          Read
                        </Body>
                      </Pressable>
                    </View>
                    {reading === d ? (
                      <Body
                        muted
                        size={13}
                        style={{ paddingHorizontal: 14, paddingBottom: 12, lineHeight: 19 }}
                      >
                        The full text of the {d.toLowerCase()} shows here once the agreement packet
                        is final.
                      </Body>
                    ) : null}
                  </View>
                );
              })}
            </Card>
            {field('signedName', "Owner's full name")}
            <SignaturePad onChange={setSignature} onDrawing={setDrawing} />
          </>
        ) : null}

        {!ok ? (
          <Body muted size={13}>
            {missing}
          </Body>
        ) : null}
      </ScrollView>
      <BottomBar>
        <Button
          testID="signup-next"
          title={step < 4 ? `Next: ${STEPS[step + 1]}` : 'Finish sign-up'}
          disabled={!ok}
          onPress={next}
        />
      </BottomBar>
    </View>
  );
}
