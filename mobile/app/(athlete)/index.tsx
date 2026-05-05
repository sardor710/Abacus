import { View, Text, ScrollView, Pressable, Dimensions } from 'react-native';
import { Link } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useAuthStore, useNotificationStore } from '../../lib/stores';
import { useHeroAds, useVenues, useMatches } from '../../lib/hooks';
import { COLORS, SPORTS, formatDate, formatTime } from '@actra/shared';
import { useCallback, useEffect, useState, useRef } from 'react';
import { RefreshControl } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const PRIMARY = '#2E6F40';
const BG = '#FCF8F8';
const TEXT_PRIMARY = '#1B3A26';
const TEXT_SECONDARY = '#4A6B55';
const CARD_BG = '#FFFFFF';

export default function HomeScreen() {
  const { profile } = useAuthStore();
  const { unreadCount, subscribeToNotifications, fetchNotifications } = useNotificationStore();

  const { data: heroAds, refetch: refetchAds } = useHeroAds();
  const { data: venues, refetch: refetchVenues } = useVenues();
  const { data: matches, refetch: refetchMatches } = useMatches();

  const [refreshing, setRefreshing] = useState(false);
  const [activeAdIndex, setActiveAdIndex] = useState(0);
  const scrollRef = useRef<ScrollView>(null);

  const firstName = profile?.full_name?.split(' ')[0] || 'Athlete';

  useEffect(() => {
    subscribeToNotifications();
    fetchNotifications();
  }, []);

  // Auto-scroll hero ads
  useEffect(() => {
    if (!heroAds?.length) return;
    const interval = setInterval(() => {
      setActiveAdIndex((prev) => {
        const next = (prev + 1) % heroAds.length;
        scrollRef.current?.scrollTo({ x: next * (SCREEN_WIDTH - 48), animated: true });
        return next;
      });
    }, 5000);
    return () => clearInterval(interval);
  }, [heroAds?.length]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refetchAds(), refetchVenues(), refetchMatches()]);
    setRefreshing(false);
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: BG }} edges={['top']}>
      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={PRIMARY} />
        }
      >
        {/* Header */}
        <View style={{ paddingHorizontal: 24, paddingTop: 16, paddingBottom: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View>
            <Text style={{ fontSize: 26, fontWeight: '700', color: TEXT_PRIMARY }}>
              Hello, {firstName}! 👋
            </Text>
            <Text style={{ fontSize: 15, color: TEXT_SECONDARY, marginTop: 4 }}>
              Find your next game
            </Text>
          </View>
          <Link href="/notifications" asChild>
            <Pressable style={{
              width: 48, height: 48, borderRadius: 16,
              backgroundColor: CARD_BG, alignItems: 'center', justifyContent: 'center',
              shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
            }}>
              <Ionicons name="notifications" size={22} color={PRIMARY} />
              {unreadCount > 0 && (
                <View style={{
                  position: 'absolute', top: -2, right: -2,
                  width: 20, height: 20, borderRadius: 10,
                  backgroundColor: '#EF4444', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Text style={{ color: '#fff', fontSize: 11, fontWeight: '700' }}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </Text>
                </View>
              )}
            </Pressable>
          </Link>
        </View>

        {/* ── Featured: Nearby Match Request ── */}
        <View style={{ paddingHorizontal: 24, marginBottom: 24 }}>
          <Text style={{ fontSize: 18, fontWeight: '700', color: TEXT_PRIMARY, marginBottom: 14 }}>
            🔥 Game Requests
          </Text>
          <View style={{
            backgroundColor: PRIMARY, borderRadius: 20, padding: 20,
            shadowColor: PRIMARY, shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.3, shadowRadius: 14, elevation: 6,
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
              <View style={{
                width: 48, height: 48, borderRadius: 14,
                backgroundColor: 'rgba(255,255,255,0.2)',
                alignItems: 'center', justifyContent: 'center', marginRight: 14,
              }}>
                <Text style={{ fontSize: 28 }}>⚽</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: '#fff', fontSize: 17, fontWeight: '600' }}>
                  Nearby Match Request
                </Text>
                <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 13, marginTop: 2 }}>
                  3 km away • Starts in 45 min
                </Text>
              </View>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={{
                  backgroundColor: 'rgba(255,255,255,0.2)',
                  paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8,
                }}>
                  <Text style={{ color: '#fff', fontSize: 13, fontWeight: '600' }}>7/10 Players</Text>
                </View>
                <View style={{
                  backgroundColor: 'rgba(255,255,255,0.2)',
                  paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8,
                }}>
                  <Text style={{ color: '#fff', fontSize: 13, fontWeight: '600' }}>Intermediate</Text>
                </View>
              </View>
              <Pressable style={{
                backgroundColor: '#fff', paddingHorizontal: 20, paddingVertical: 10,
                borderRadius: 12,
              }}>
                <Text style={{ color: PRIMARY, fontWeight: '700', fontSize: 14 }}>Join</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* ── Available Games ── */}
        <View style={{ marginBottom: 24 }}>
          <View style={{ paddingHorizontal: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <Text style={{ fontSize: 18, fontWeight: '700', color: TEXT_PRIMARY }}>
              ⚡ Available Games
            </Text>
            <Link href="/matches" asChild>
              <Pressable>
                <Text style={{ color: PRIMARY, fontWeight: '600', fontSize: 14 }}>See All</Text>
              </Pressable>
            </Link>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 24, gap: 14 }}>
            {matches && matches.length > 0 ? (
              matches.slice(0, 5).map((match) => (
                <Link key={match.id} href={`/match/${match.id}`} asChild>
                  <Pressable style={{
                    backgroundColor: CARD_BG, borderRadius: 18, padding: 16, width: 200,
                    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
                  }}>
                    <View style={{
                      width: 44, height: 44, borderRadius: 12,
                      backgroundColor: (SPORTS[match.sport]?.color || '#6B7280') + '18',
                      alignItems: 'center', justifyContent: 'center', marginBottom: 12,
                    }}>
                      <Text style={{ fontSize: 24 }}>{SPORTS[match.sport]?.icon || '🎯'}</Text>
                    </View>
                    <Text style={{ fontWeight: '600', fontSize: 15, color: TEXT_PRIMARY, marginBottom: 4 }}>
                      {SPORTS[match.sport]?.label || 'Match'}
                    </Text>
                    <Text style={{ fontSize: 13, color: TEXT_SECONDARY, marginBottom: 8 }}>
                      {formatDate(match.date_time)} • {formatTime(match.date_time)}
                    </Text>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <View style={{
                        paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6,
                        backgroundColor: match.status === 'open' ? 'rgba(46,111,64,0.1)' : 'rgba(249,115,22,0.1)',
                      }}>
                        <Text style={{
                          fontSize: 12, fontWeight: '600',
                          color: match.status === 'open' ? PRIMARY : '#F97316',
                        }}>
                          {match.status === 'open' ? 'Open' : 'Full'}
                        </Text>
                      </View>
                      <Text style={{ fontSize: 12, color: TEXT_SECONDARY }}>
                        {match.current_players}/{match.max_players}
                      </Text>
                    </View>
                  </Pressable>
                </Link>
              ))
            ) : (
              <>
                {/* Demo cards when no real data */}
                <DemoGameCard sport="Football" icon="⚽" time="Today, 6:00 PM" players="4/10" status="Open" color="#22C55E" />
                <DemoGameCard sport="Basketball" icon="🏀" time="Today, 7:30 PM" players="8/10" status="Open" color="#F97316" />
                <DemoGameCard sport="Tennis" icon="🎾" time="Tomorrow, 9:00 AM" players="1/2" status="Open" color="#84CC16" />
              </>
            )}
          </ScrollView>
        </View>

        {/* ── Available Courts ── */}
        <View style={{ marginBottom: 24 }}>
          <View style={{ paddingHorizontal: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <Text style={{ fontSize: 18, fontWeight: '700', color: TEXT_PRIMARY }}>
              🏟️ Available Courts
            </Text>
            <Link href="/venues" asChild>
              <Pressable>
                <Text style={{ color: PRIMARY, fontWeight: '600', fontSize: 14 }}>See All</Text>
              </Pressable>
            </Link>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 24, gap: 14 }}>
            {venues && venues.length > 0 ? (
              venues.slice(0, 5).map((venue) => (
                <Link key={venue.id} href={`/venue/${venue.id}`} asChild>
                  <Pressable style={{
                    backgroundColor: CARD_BG, borderRadius: 18, overflow: 'hidden', width: 220,
                    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
                  }}>
                    <Image
                      source={{ uri: venue.images?.[0] || 'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=400' }}
                      style={{ width: 220, height: 130 }}
                      contentFit="cover"
                    />
                    <View style={{ padding: 14 }}>
                      <Text style={{ fontWeight: '600', fontSize: 15, color: TEXT_PRIMARY }} numberOfLines={1}>
                        {venue.name}
                      </Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
                        <Ionicons name="location-outline" size={14} color={TEXT_SECONDARY} />
                        <Text style={{ marginLeft: 4, fontSize: 13, color: TEXT_SECONDARY }} numberOfLines={1}>
                          {venue.address}
                        </Text>
                      </View>
                      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
                        <View style={{
                          backgroundColor: 'rgba(46,111,64,0.1)',
                          paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8,
                        }}>
                          <Text style={{ color: PRIMARY, fontSize: 12, fontWeight: '600' }}>Book Now</Text>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                          <Ionicons name="star" size={13} color="#F59E0B" />
                          <Text style={{ fontSize: 13, fontWeight: '600', color: TEXT_PRIMARY, marginLeft: 3 }}>4.8</Text>
                        </View>
                      </View>
                    </View>
                  </Pressable>
                </Link>
              ))
            ) : (
              <>
                <DemoCourtCard name="Tashkent Arena" address="12 Amir Temur St" />
                <DemoCourtCard name="Green Field Complex" address="45 Navoi Ave" />
                <DemoCourtCard name="Sport City Center" address="8 Mirzo Ulugbek" />
              </>
            )}
          </ScrollView>
        </View>

        {/* ── Tournaments ── */}
        <View style={{ paddingHorizontal: 24, marginBottom: 32 }}>
          <Text style={{ fontSize: 18, fontWeight: '700', color: TEXT_PRIMARY, marginBottom: 14 }}>
            🏆 Tournaments
          </Text>
          <View style={{
            backgroundColor: CARD_BG, borderRadius: 20, overflow: 'hidden',
            shadowColor: '#000', shadowOffset: { width: 0, height: 3 },
            shadowOpacity: 0.08, shadowRadius: 12, elevation: 3,
          }}>
            {/* Gradient-like header */}
            <View style={{
              backgroundColor: TEXT_PRIMARY, padding: 20,
              flexDirection: 'row', alignItems: 'center',
            }}>
              <View style={{
                width: 56, height: 56, borderRadius: 16,
                backgroundColor: 'rgba(255,255,255,0.15)',
                alignItems: 'center', justifyContent: 'center', marginRight: 16,
              }}>
                <Text style={{ fontSize: 32 }}>🏆</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: '#fff', fontSize: 19, fontWeight: '700' }}>
                  Actra Cup 2026
                </Text>
                <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14, marginTop: 3 }}>
                  5v5 Football Tournament
                </Text>
              </View>
            </View>
            <View style={{ padding: 20 }}>
              <View style={{ flexDirection: 'row', gap: 16, marginBottom: 16 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 12, color: TEXT_SECONDARY, marginBottom: 4 }}>Date</Text>
                  <Text style={{ fontSize: 14, fontWeight: '600', color: TEXT_PRIMARY }}>Mar 15, 2026</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 12, color: TEXT_SECONDARY, marginBottom: 4 }}>Prize Pool</Text>
                  <Text style={{ fontSize: 14, fontWeight: '600', color: PRIMARY }}>$500</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 12, color: TEXT_SECONDARY, marginBottom: 4 }}>Teams</Text>
                  <Text style={{ fontSize: 14, fontWeight: '600', color: TEXT_PRIMARY }}>12/16</Text>
                </View>
              </View>
              <Pressable style={{
                backgroundColor: PRIMARY, paddingVertical: 14, borderRadius: 14,
                alignItems: 'center',
                shadowColor: PRIMARY, shadowOffset: { width: 0, height: 3 },
                shadowOpacity: 0.25, shadowRadius: 8, elevation: 3,
              }}>
                <Text style={{ color: '#fff', fontWeight: '600', fontSize: 16 }}>Register Now</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* ── Popular Sports (quick filters) ── */}
        <View style={{ paddingHorizontal: 24, marginBottom: 32 }}>
          <Text style={{ fontSize: 18, fontWeight: '700', color: TEXT_PRIMARY, marginBottom: 14 }}>
            🎯 Popular Sports
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              {Object.entries(SPORTS).map(([key, sport]) => (
                <Link key={key} href={`/venues?sport=${key}`} asChild>
                  <Pressable style={{
                    backgroundColor: CARD_BG, paddingHorizontal: 20, paddingVertical: 16,
                    borderRadius: 16, alignItems: 'center', minWidth: 80,
                    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
                  }}>
                    <Text style={{ fontSize: 28, marginBottom: 6 }}>{sport.icon}</Text>
                    <Text style={{ fontSize: 13, fontWeight: '600', color: TEXT_PRIMARY }}>
                      {sport.label}
                    </Text>
                  </Pressable>
                </Link>
              ))}
            </View>
          </ScrollView>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

/* ── Demo Components (shown when no real data) ── */

function DemoGameCard({ sport, icon, time, players, status, color }: {
  sport: string; icon: string; time: string; players: string; status: string; color: string;
}) {
  return (
    <View style={{
      backgroundColor: CARD_BG, borderRadius: 18, padding: 16, width: 200,
      shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
    }}>
      <View style={{
        width: 44, height: 44, borderRadius: 12,
        backgroundColor: color + '18',
        alignItems: 'center', justifyContent: 'center', marginBottom: 12,
      }}>
        <Text style={{ fontSize: 24 }}>{icon}</Text>
      </View>
      <Text style={{ fontWeight: '600', fontSize: 15, color: TEXT_PRIMARY, marginBottom: 4 }}>
        {sport}
      </Text>
      <Text style={{ fontSize: 13, color: TEXT_SECONDARY, marginBottom: 8 }}>
        {time}
      </Text>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View style={{
          paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6,
          backgroundColor: 'rgba(46,111,64,0.1)',
        }}>
          <Text style={{ fontSize: 12, fontWeight: '600', color: PRIMARY }}>{status}</Text>
        </View>
        <Text style={{ fontSize: 12, color: TEXT_SECONDARY }}>{players}</Text>
      </View>
    </View>
  );
}

function DemoCourtCard({ name, address }: { name: string; address: string }) {
  return (
    <View style={{
      backgroundColor: CARD_BG, borderRadius: 18, overflow: 'hidden', width: 220,
      shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
    }}>
      <View style={{
        width: 220, height: 130,
        backgroundColor: 'rgba(46,111,64,0.08)',
        alignItems: 'center', justifyContent: 'center',
      }}>
        <Text style={{ fontSize: 40 }}>🏟️</Text>
      </View>
      <View style={{ padding: 14 }}>
        <Text style={{ fontWeight: '600', fontSize: 15, color: TEXT_PRIMARY }}>{name}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
          <Ionicons name="location-outline" size={14} color={TEXT_SECONDARY} />
          <Text style={{ marginLeft: 4, fontSize: 13, color: TEXT_SECONDARY }}>{address}</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
          <View style={{
            backgroundColor: 'rgba(46,111,64,0.1)',
            paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8,
          }}>
            <Text style={{ color: PRIMARY, fontSize: 12, fontWeight: '600' }}>Book Now</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="star" size={13} color="#F59E0B" />
            <Text style={{ fontSize: 13, fontWeight: '600', color: TEXT_PRIMARY, marginLeft: 3 }}>4.8</Text>
          </View>
        </View>
      </View>
    </View>
  );
}
