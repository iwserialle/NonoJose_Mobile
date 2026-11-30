import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { AdminButton, AdminPage, CellText, Section, Table } from '@/components/admin';
import { Body, Field, Heading } from '@/components/ui';
import { REPS, type AdminStore } from '@/data/admin';
import { formatCents } from '@/lib/order-rules';
import { daysAgo, storeStatus, STORE_STATUS_LABEL } from '@/lib/rep-rules';
import { useAdmin } from '@/state/admin';
import { useTheme } from '@/theme';

const repName = (id: string) => REPS.find((r) => r.id === id)?.name ?? '—';

/** Admin Stores and reps: new stores to review, each rep, and every store. */
export default function AdminStores() {
  const { c, fonts } = useTheme();
  const { stores, approve } = useAdmin();
  const [reviewing, setReviewing] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [email, setEmail] = useState('');
  const waiting = stores.filter((s) => s.needsReview);
  const live = stores.filter((s) => !s.needsReview);

  const status = (s: AdminStore) => {
    if (s.needsReview) return { text: 'Review', color: c.warn };
    if (s.lastOrderDays === null) return { text: 'New', color: c.ok };
    const st = storeStatus(s.lastOrderDays);
    return {
      text: STORE_STATUS_LABEL[st],
      color: { active: c.ok, at_risk: c.warn, inactive: c.bad }[st],
    };
  };

  const outline = (title: string, onPress: () => void, testID?: string) => (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      onPress={onPress}
      style={{
        height: 44,
        paddingHorizontal: 16,
        borderRadius: 10,
        borderWidth: 1.5,
        borderColor: c.accent,
        justifyContent: 'center',
      }}
    >
      <Text style={{ fontFamily: fonts.bold, fontSize: 14, color: c.accent }}>{title}</Text>
    </Pressable>
  );

  return (
    <AdminPage
      title="Stores and reps"
      sub="Sample data"
      actions={<AdminButton filled title="Invite a rep" onPress={() => setInviting((v) => !v)} />}
    >
      {inviting ? (
        <Section title="Invite a rep">
          <Field
            label="Rep's email"
            placeholder="name@nonojose.com"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />
          <Body muted size={13}>
            The rep gets an email to set up their login. Invites go out once accounts are live;
            nothing is sent from this sample.
          </Body>
        </Section>
      ) : null}

      {waiting.length ? (
        <View
          style={{
            padding: 14,
            borderRadius: 12,
            borderWidth: 1.5,
            borderColor: c.accent,
            backgroundColor: c.card,
            gap: 12,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              gap: 12,
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Body size={14} style={{ lineHeight: 20, flexShrink: 1 }}>
              <Body weight="bold" size={14}>
                {waiting.length} new store{waiting.length > 1 ? 's' : ''} waiting for review.
              </Body>{' '}
              Check the seller’s permit and license, then approve. The license photo is deleted
              after approval.
            </Body>
            {outline(reviewing ? 'Close' : 'Review', () => setReviewing((v) => !v), 'review')}
          </View>
          {reviewing
            ? waiting.map((s) => (
                <View
                  key={s.name}
                  style={{ gap: 10, paddingTop: 12, borderTopWidth: 1, borderTopColor: c.line }}
                >
                  <Heading size={20} style={{ fontFamily: fonts.heading }}>
                    {s.name}
                  </Heading>
                  <Body muted size={13}>
                    {s.area} · signed up by {repName(s.repId)} · pays {s.pays.toLowerCase()}
                  </Body>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
                    {["Seller's permit", "Driver's license"].map((doc) => (
                      <View
                        key={doc}
                        style={{
                          flexGrow: 1,
                          flexBasis: 220,
                          height: 120,
                          borderRadius: 12,
                          borderWidth: 1,
                          borderColor: c.line,
                          backgroundColor: c.card2,
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 4,
                        }}
                      >
                        <Body weight="semibold" size={14}>
                          {doc}
                        </Body>
                        <Body muted size={12}>
                          Photo shows here with real accounts
                        </Body>
                      </View>
                    ))}
                  </View>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <AdminButton
                      filled
                      testID={`approve-${s.name}`}
                      title="Approve store"
                      onPress={() => approve(s.name)}
                    />
                  </View>
                </View>
              ))
            : null}
        </View>
      ) : null}

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
        {REPS.map((p) => {
          const mine = live.filter((s) => s.repId === p.id);
          const risk = mine.filter((s) => storeStatus(s.lastOrderDays) === 'at_risk').length;
          return (
            <View
              key={p.id}
              style={{
                flexGrow: 1,
                flexBasis: 240,
                padding: 16,
                borderRadius: 16,
                backgroundColor: c.card,
                borderWidth: 1,
                borderColor: c.line,
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <View style={{ flexShrink: 1 }}>
                <Body weight="bold" size={16}>
                  {p.name}
                </Body>
                <Body muted size={13} style={{ paddingTop: 2 }}>
                  {p.areas}
                </Body>
                <Body muted size={13}>
                  {mine.length} stores · {risk} at risk
                </Body>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={{ fontFamily: fonts.headingHeavy, fontSize: 24, color: c.highlight }}>
                  {formatCents(p.salesCents).replace(/\.00$/, '')}
                </Text>
                <Body muted size={12}>
                  this month
                </Body>
              </View>
            </View>
          );
        })}
      </View>

      <Section>
        <Table
          rowKey={(s) => s.name}
          rows={stores}
          columns={[
            {
              key: 'name',
              label: 'Store',
              width: 150,
              render: (s) => <CellText bold>{s.name}</CellText>,
            },
            { key: 'area', label: 'Area', width: 100, render: (s) => s.area },
            { key: 'rep', label: 'Rep', width: 160, render: (s) => repName(s.repId) },
            {
              key: 'order',
              label: 'Last order',
              width: 110,
              render: (s) => (s.lastOrderDays === null ? 'New' : daysAgo(s.lastOrderDays)),
            },
            { key: 'login', label: 'Last login', width: 130, render: (s) => s.lastLogin },
            { key: 'pays', label: 'Pays', width: 110, render: (s) => s.pays },
            {
              key: 'status',
              label: 'Status',
              width: 80,
              render: (s) => {
                const st = status(s);
                return (
                  <CellText bold color={st.color}>
                    {st.text}
                  </CellText>
                );
              },
            },
          ]}
        />
      </Section>
    </AdminPage>
  );
}
