import React, { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, layout, radius } from '../theme';

const SEARCH_ICON = require('../assets/vacancy-search.png');
const FILTER_ICON = require('../assets/vacancy-filter.png');
const SORT_ICON = require('../assets/vacancy-sort.png');
const DRONES = [
  require('../assets/vacancy-drone-1.png'),
  require('../assets/vacancy-drone-2.png'),
  require('../assets/vacancy-drone-3.png'),
  require('../assets/vacancy-drone-4.png'),
  require('../assets/vacancy-drone-5.png'),
];
const EMBLEMS = [
  require('../assets/vacancy-emblem-1.png'),
  require('../assets/vacancy-emblem-2.png'),
  require('../assets/vacancy-emblem-3.png'),
  require('../assets/vacancy-emblem-4.png'),
  require('../assets/vacancy-emblem-5.png'),
  require('../assets/vacancy-emblem-6.png'),
  require('../assets/vacancy-emblem-7.png'),
  require('../assets/vacancy-emblem-8.png'),
];

const TABS = ['Лінія дронів', 'Для вас', 'Всі вакансії'] as const;
type Tab = (typeof TABS)[number];

const INTERESTS = [
  'Авіація',
  'Артилерія',
  'БПЛА',
  'Броньована техніка',
  'Звʼязок',
  'Зеніт/ППО',
  'IT',
  'Командування',
  'Кухня',
  'Логістика',
  'Медицина',
  'Медіа',
];

const JOBS = [
  {
    title: 'Помічник начальника відділу-начальник служби ОДТ',
    meta: 'Ужгородський зональний відділ ВСП',
    image: require('../assets/vacancy-job-1.png'),
  },
  {
    title: 'Офіцер служби ОДТ',
    meta: 'Ужгородський зональний відділ ВСП',
    image: require('../assets/vacancy-job-2.png'),
  },
  {
    title: 'Начальник групи ЦВС',
    meta: '64 окрема механізована бригада ЗСУ',
    image: require('../assets/vacancy-job-3.png'),
  },
  {
    title: 'Кухар',
    meta: 'Батальйон безпілотних систем «Цукрарня Птахів Мадяра»',
    image: require('../assets/vacancy-job-4.png'),
  },
  {
    title: 'Маляр-штукатур',
    meta: 'Батальйон безпілотних систем «Цукрарня Птахів Мадяра»',
    image: require('../assets/vacancy-job-5.png'),
  },
  {
    title: 'Штаб-сержант 3 категорії',
    meta: '1 окрема шляхо-відновлювальна бригада ДССТ',
    image: require('../assets/vacancy-job-6.png'),
  },
];

const SCREEN_PAD = 16;
const CARD_PAD = 24;
const EMBLEM_GAP = 13;

function PromoCard({
  variant,
  emblemSize,
  cardHeight,
}: {
  variant: 'drones' | 'contracts';
  emblemSize: number;
  cardHeight: number;
}) {
  const cells = [...EMBLEMS, null];
  const gridWidth = emblemSize * 3 + EMBLEM_GAP * 2;

  return (
    <View style={[styles.promoCard, { minHeight: cardHeight }]}>
      <Text style={styles.promoTitle}>На вас чекають</Text>

      {variant === 'drones' ? (
        <View style={styles.promoBody}>
          <View
            style={[styles.droneGrid, { width: gridWidth, gap: EMBLEM_GAP }]}
          >
            {DRONES.map((src, index) => (
              <View
                key={index}
                style={[
                  styles.emblemCell,
                  { width: emblemSize, height: emblemSize },
                ]}
              >
                <Image
                  source={src}
                  style={styles.emblemImage}
                  resizeMode="contain"
                />
              </View>
            ))}
          </View>
        </View>
      ) : (
        <View style={styles.promoBody}>
          <View
            style={[styles.emblemGrid, { width: gridWidth, gap: EMBLEM_GAP }]}
          >
            {cells.map((src, index) => (
              <View
                key={index}
                style={[
                  styles.emblemCell,
                  { width: emblemSize, height: emblemSize },
                ]}
              >
                {src ? (
                  <Image
                    source={src}
                    style={styles.emblemImage}
                    resizeMode="contain"
                  />
                ) : (
                  <View
                    style={[
                      styles.moreEmblem,
                      {
                        width: Math.round(emblemSize * 0.55),
                        height: Math.round(emblemSize * 0.55),
                        borderRadius: Math.round(emblemSize * 0.275),
                      },
                    ]}
                  >
                    <Text style={styles.moreEmblemText}>+375</Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        </View>
      )}

      <Pressable style={styles.promoBtn} onPress={() => {}}>
        <Text style={styles.promoBtnText}>Змінити перебіг подій</Text>
      </Pressable>
    </View>
  );
}

export function VacanciesScreen() {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>('Лінія дронів');
  const [picked, setPicked] = useState<string[]>([]);

  const emblemSize = 90;
  const gridToBtnGap = Math.round(emblemSize * 0.85);
  const cardHeight =
    22 +
    20 +
    16 +
    emblemSize * 3 +
    EMBLEM_GAP * 2 +
    gridToBtnGap +
    layout.primaryButtonHeight +
    18;

  const toggle = (item: string) => {
    setPicked(prev =>
      prev.includes(item) ? prev.filter(x => x !== item) : [...prev, item],
    );
  };

  return (
    <View
      style={[
        styles.root,
        {
          paddingTop: insets.top + layout.screenTopInset,
          paddingHorizontal: SCREEN_PAD,
        },
      ]}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Вакансії в {'\n'}Силах оборони України</Text>
        <Pressable style={styles.searchBtn} onPress={() => {}} hitSlop={8}>
          <Image
            source={SEARCH_ICON}
            style={styles.searchIcon}
            resizeMode="contain"
          />
        </Pressable>
      </View>

      <View style={styles.tabsWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabs}
          style={styles.tabsScroll}
        >
          {TABS.map(item => {
            const on = item === tab;
            return (
              <Pressable
                key={item}
                onPress={() => setTab(item)}
                style={styles.tab}
              >
                <Text style={[styles.tabText, on && styles.tabTextOn]}>
                  {item}
                </Text>
                {on ? <View style={styles.tabLine} /> : null}
              </Pressable>
            );
          })}
        </ScrollView>
        <View pointerEvents="none" style={styles.tabsRule} />
      </View>

      <ScrollView
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      >
        {tab === 'Для вас' ? (
          <View style={[styles.card, { height: cardHeight }]}>
            <View>
              <View style={styles.cardHandle} />
              <Text style={styles.question}>Що вас цікавить?</Text>
              <View style={styles.chips}>
                {INTERESTS.map(item => {
                  const on = picked.includes(item);
                  return (
                    <Pressable
                      key={item}
                      onPress={() => toggle(item)}
                      style={[styles.chip, on && styles.chipOn]}
                    >
                      <Text style={styles.chipText}>{item}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
            <Pressable
              disabled={picked.length === 0}
              style={[styles.answer, picked.length > 0 && styles.answerOn]}
              onPress={() => {}}
            >
              <Text
                style={[
                  styles.answerText,
                  picked.length > 0 && styles.answerTextOn,
                ]}
              >
                Відповісти
              </Text>
            </Pressable>
          </View>
        ) : tab === 'Лінія дронів' ? (
          <PromoCard
            variant="drones"
            emblemSize={emblemSize}
            cardHeight={cardHeight}
          />
        ) : (
          JOBS.map(item => (
            <View key={item.title} style={styles.job}>
              <Image
                source={item.image}
                style={styles.jobImage}
                resizeMode="contain"
              />
              <View style={styles.jobText}>
                <Text style={styles.jobTitle}>{item.title}</Text>
                <Text style={styles.jobMeta}>{item.meta}</Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {tab === 'Всі вакансії' ? (
        <View style={styles.floatRow}>
          <View style={styles.floatBtn}>
            <Image
              source={FILTER_ICON}
              style={styles.floatIcon}
              resizeMode="contain"
            />
            <Text style={styles.floatText}>Фільтр</Text>
          </View>
          <View style={styles.floatBtn}>
            <Image
              source={SORT_ICON}
              style={styles.floatIcon}
              resizeMode="contain"
            />
            <Text style={styles.floatText}>Сортування</Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 22,
  },
  title: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: -0.4,
    color: colors.text,
  },
  searchBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 0,
    marginLeft: 12,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  searchIcon: {
    width: 20,
    height: 20,
  },
  tabsWrap: {
    marginBottom: 14,
    paddingHorizontal: 4,
  },
  tabsScroll: {
    flexGrow: 0,
    zIndex: 1,
  },
  tabs: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 18,
    paddingRight: 8,
  },
  tabsRule: {
    height: 1,
    backgroundColor: '#C9C8B8',
    marginTop: -1,
  },
  tab: {
    paddingBottom: 10,
  },
  tabText: {
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSoft,
  },
  tabTextOn: {
    fontFamily: fonts.medium,
    color: colors.text,
  },
  tabLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 2,
    backgroundColor: colors.text,
  },
  list: {
    paddingBottom: 110,
    paddingTop: 2,
  },
  promoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    paddingTop: 22,
    paddingBottom: 18,
    paddingHorizontal: CARD_PAD,
    justifyContent: 'space-between',
  },
  promoTitle: {
    fontFamily: fonts.medium,
    fontSize: 20,
    lineHeight: 20,
    color: colors.text,
    textAlign: 'center',
    marginBottom: 36,
    marginTop: 10,
  },
  promoBody: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    width: '100%',
  },
  emblemGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    alignContent: 'flex-start',
  },
  droneGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignContent: 'flex-start',
  },
  emblemCell: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emblemImage: {
    width: '100%',
    height: '100%',
  },
  moreEmblem: {
    backgroundColor: '#1A1A1A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreEmblemText: {
    fontFamily: fonts.medium,
    color: '#FFFFFF',
    fontSize: 15,
  },
  promoBtn: {
    height: layout.primaryButtonHeight,
    width: '100%',
    borderRadius: radius.pill,
    backgroundColor: colors.orange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  promoBtnText: {
    fontFamily: fonts.medium,
    fontSize: 17,
    letterSpacing: -0.41,
    color: colors.text,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    paddingTop: 10,
    paddingBottom: 20,
    paddingHorizontal: 18,
    justifyContent: 'space-between',
  },
  cardHandle: {
    alignSelf: 'center',
    width: 36,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#000000',
    marginBottom: 18,
  },
  question: {
    fontFamily: fonts.bold,
    fontSize: 17,
    lineHeight: 22,
    letterSpacing: -0.2,
    color: colors.text,
    marginBottom: 16,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingRight: 30,
  },
  chip: {
    backgroundColor: '#DFDFCF',
    borderRadius: radius.pill,
    paddingHorizontal: 16,
    paddingVertical: 15,
  },
  chipOn: {
    backgroundColor: '#C9C8B8',
  },
  chipText: {
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 16,
    color: colors.text,
  },
  answer: {
    height: layout.primaryButtonHeight,
    borderRadius: radius.pill,
    backgroundColor: '#B2B29E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  answerOn: {
    backgroundColor: colors.orange,
  },
  answerText: {
    fontFamily: fonts.light,
    fontSize: 17,
    letterSpacing: -0.41,
    color: '#535349',
  },
  answerTextOn: {
    fontFamily: fonts.medium,
    color: colors.text,
  },
  job: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 24,
    paddingVertical: 14,
    paddingHorizontal: 14,
    marginBottom: 10,
    gap: 14,
  },
  jobImage: {
    width: 48,
    height: 48,
  },
  jobText: {
    flex: 1,
  },
  jobTitle: {
    fontFamily: fonts.medium,
    fontSize: 16,
    lineHeight: 20,
    letterSpacing: -0.2,
    color: colors.text,
  },
  jobMeta: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 18,
    marginTop: 4,
    color: colors.text,
  },
  floatRow: {
    position: 'absolute',
    left: SCREEN_PAD,
    right: SCREEN_PAD,
    bottom: 18,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  floatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2C2C2C',
    borderRadius: radius.pill,
    paddingLeft: 15,
    paddingRight: 19,
    paddingVertical: 12,
    gap: 6,
  },
  floatIcon: {
    width: 30,
    height: 30,
  },
  floatText: {
    fontFamily: fonts.medium,
    fontSize: 15,
    letterSpacing: -0.2,
    color: '#fff',
  },
});
