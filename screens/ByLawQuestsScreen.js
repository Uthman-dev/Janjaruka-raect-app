import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Dimensions,
  Animated,
  Easing,
  Platform,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";

import questData from "../data/bylawQuestsData.json";
import { useQuestProgress } from "./useQuestProgress";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// ─── palette (matches CategoriesScreen) + quiz feedback colours ───
const C = {
  neutral: "#F8FAFC",
  surface: "#FFFFFF",
  surfaceTint: "#F0F4F8",
  navy: "#003055",
  navySoft: "#94A3B8",
  border: "#F1F5F9",
  yellow: "#FFD649",
  green: "#16A34A",
  greenSoft: "#DCFCE7",
  red: "#DC2626",
  redSoft: "#FEE2E2",
};

const LETTERS = ["A", "B", "C", "D"];

export default function ByLawQuestsScreen({ onClose, onViewByLaw }) {
  const { questCategories, dailyChallenge, quizzes } = questData;

  const quizById = useMemo(
    () => Object.fromEntries(quizzes.map((q) => [q.id, q])),
    [quizzes]
  );
  const quizzesByCat = useMemo(() => {
    const m = {};
    for (const c of questCategories) {
      m[c.id] = quizzes
        .filter((q) => q.category_id === c.id)
        .map((q) => q.id);
    }
    return m;
  }, [questCategories, quizzes]);

  const progress = useQuestProgress(quizzes);

  // view: "hub" | "quiz" | "result"
  const [view, setView] = useState("hub");
  // run: { kind: "daily"|"category", categoryId?, title, subtitle, quizIds }
  const [run, setRun] = useState(null);
  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [earnedBadge, setEarnedBadge] = useState(null);
  const [badgesBeforeRun, setBadgesBeforeRun] = useState(() => new Set());

  // ─── animations ───
  const entrance = useRef(new Animated.Value(SCREEN_WIDTH)).current;
  const hubAnim = useRef(new Animated.Value(0)).current;
  const quizAnim = useRef(new Animated.Value(0)).current;
  const resultAnim = useRef(new Animated.Value(0)).current;
  const feedbackAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(entrance, {
      toValue: 0,
      tension: 70,
      friction: 12,
      useNativeDriver: true,
    }).start(() => {
      enterView(hubAnim);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const enterView = (anim) => {
    anim.setValue(0);
    Animated.timing(anim, {
      toValue: 1,
      duration: 380,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  };

  const slide = (v, dist = 18) =>
    v.interpolate({ inputRange: [0, 1], outputRange: [dist, 0] });

  // ─── run lifecycle ───
  const startRun = (kind, payload) => {
    setBadgesBeforeRun(new Set(progress.badges));
    setRun({ kind, ...payload });
    setQIndex(0);
    setSelected(null);
    setScore(0);
    setEarnedBadge(null);
    setView("quiz");
    enterView(quizAnim);
  };

  const startDaily = () =>
    startRun("daily", {
      title: dailyChallenge.title,
      subtitle: dailyChallenge.subtitle,
      quizIds: dailyChallenge.quizIds,
    });

  const startCategoryQuest = (cat) =>
    startRun("category", {
      categoryId: cat.id,
      title: cat.questTitle,
      subtitle: cat.name,
      quizIds: quizzesByCat[cat.id],
    });

  const backToHub = () => {
    setView("hub");
    setRun(null);
    setSelected(null);
    setQIndex(0);
    setScore(0);
    setEarnedBadge(null);
    enterView(hubAnim);
  };

  const currentQuiz = run ? quizById[run.quizIds[qIndex]] : null;

  const chooseOption = (idx) => {
    if (selected !== null || !currentQuiz) return;
    setSelected(idx);
    if (idx === currentQuiz.correct_index) {
      setScore((s) => s + 1);
    }
    feedbackAnim.setValue(0);
    Animated.timing(feedbackAnim, {
      toValue: 1,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  };

  const goNext = () => {
    if (!run) return;
    // record the just-answered quiz as complete
    if (currentQuiz) progress.recordQuizComplete(currentQuiz.id);

    if (qIndex + 1 < run.quizIds.length) {
      setQIndex((i) => i + 1);
      setSelected(null);
      // subtle re-entry for the next question
      quizAnim.setValue(0.7);
      Animated.timing(quizAnim, {
        toValue: 1,
        duration: 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    } else {
      finishRun();
    }
  };

  const finishRun = () => {
    // determine whether this run newly earned a category badge
    const completedSet = new Set([
      ...progress.completedQuizIds,
      ...run.quizIds,
    ]);
    const touchedCats = [
      ...new Set(run.quizIds.map((id) => quizById[id].category_id)),
    ];
    let newBadge = null;
    for (const catId of touchedCats) {
      const ids = quizzesByCat[catId];
      const after = ids.every((id) => completedSet.has(id));
      if (after && !badgesBeforeRun.has(catId)) {
        newBadge = catId;
        break;
      }
    }
    if (run.kind === "daily") progress.recordDailyComplete();
    setEarnedBadge(newBadge);
    setView("result");
    enterView(resultAnim);
  };

  const nextQuest = () => {
    const doneCats = new Set(progress.badges);
    const candidates = questCategories.filter((c) => !doneCats.has(c.id));
    const pick =
      candidates.find((c) => !run?.categoryId || c.id !== run.categoryId) ||
      candidates[0];
    if (pick) {
      startCategoryQuest(pick);
    } else {
      backToHub();
    }
  };

  const handleViewByLaw = (id) => {
    if (onViewByLaw) onViewByLaw(id);
  };

  // progress helpers for the hub
  const doneCountInCat = (catId) =>
    quizzesByCat[catId].filter((id) =>
      progress.completedQuizIds.includes(id)
    ).length;
  const hasBadge = (catId) => progress.badges.includes(catId);
  const totalQuizzes = quizzes.length;
  const totalBadges = questCategories.length;

  // ─── renderers ───
  const renderHub = () => (
    <Animated.View
      style={{
        opacity: hubAnim,
        transform: [{ translateY: slide(hubAnim, 16) }],
      }}
    >
      {/* summary strip */}
      <View style={styles.summaryStrip}>
        <View style={styles.summaryItem}>
          <Ionicons name="flame-outline" size={16} color={C.navy} />
          <Text style={styles.summaryText}>
            {progress.streak} day streak
          </Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Ionicons name="checkmark-done-outline" size={16} color={C.navy} />
          <Text style={styles.summaryText}>
            {progress.completedQuizIds.length}/{totalQuizzes} quizzes
          </Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Ionicons name="trophy-outline" size={16} color={C.navy} />
          <Text style={styles.summaryText}>
            {progress.badges.length}/{totalBadges} badges
          </Text>
        </View>
      </View>

      {/* daily quick challenge banner */}
      <TouchableOpacity
        style={styles.dailyBanner}
        activeOpacity={0.9}
        onPress={startDaily}
      >
        <View style={styles.dailyTop}>
          <View style={styles.dailyIconWrap}>
            <Ionicons name="flash-outline" size={24} color={C.navy} />
          </View>
          <View style={styles.dailyTextWrap}>
            <Text style={styles.dailyEyebrow}>Daily Quick Challenge</Text>
            <Text style={styles.dailyTitle}>{dailyChallenge.title}</Text>
            <Text style={styles.dailySubtitle}>{dailyChallenge.subtitle}</Text>
          </View>
        </View>
        <View style={styles.dailyFooter}>
          {progress.dailyDone ? (
            <View style={styles.dailyDoneTag}>
              <Ionicons name="checkmark-circle" size={13} color={C.navy} />
              <Text style={styles.dailyDoneText}>Done today · tap to retry</Text>
            </View>
          ) : (
            <Text style={styles.dailyCta}>Start challenge</Text>
          )}
          <Ionicons name="arrow-forward" size={18} color={C.navy} />
        </View>
      </TouchableOpacity>

      {/* category quests */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionLabel}>Category Quests</Text>
        <Text style={styles.sectionCount}>{questCategories.length}</Text>
      </View>

      {questCategories.map((cat) => {
        const done = doneCountInCat(cat.id);
        const earned = hasBadge(cat.id);
        return (
          <TouchableOpacity
            key={cat.id}
            style={styles.questRow}
            activeOpacity={0.85}
            onPress={() => startCategoryQuest(cat)}
          >
            <View style={styles.questIconWrap}>
              <Ionicons name={cat.icon} size={22} color={C.navy} />
            </View>
            <View style={styles.questTextWrap}>
              <Text style={styles.questTitle}>{cat.questTitle}</Text>
              <Text style={styles.questSub}>{cat.name}</Text>
              <View style={styles.questProgressRow}>
                <View style={styles.questProgressBar}>
                  <View
                    style={[
                      styles.questProgressFill,
                      { width: `${(done / quizzesByCat[cat.id].length) * 100}%` },
                    ]}
                  />
                </View>
                <Text style={styles.questProgressText}>
                  {done}/{quizzesByCat[cat.id].length}
                </Text>
              </View>
            </View>
            {earned ? (
              <View style={styles.questBadgeTag}>
                <Ionicons name="trophy" size={14} color={C.navy} />
              </View>
            ) : (
              <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
            )}
          </TouchableOpacity>
        );
      })}

      {/* badge shelf */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionLabel}>Badge Shelf</Text>
        <Text style={styles.sectionCount}>
          {progress.badges.length}/{totalBadges}
        </Text>
      </View>
      <View style={styles.badgeShelf}>
        {questCategories.map((cat) => {
          const earned = hasBadge(cat.id);
          return (
            <View key={cat.id} style={styles.badgeCell}>
              <View
                style={[
                  styles.badgeCircle,
                  earned ? styles.badgeEarned : styles.badgeLocked,
                ]}
              >
                <Ionicons
                  name={earned ? cat.badgeIcon : "lock-closed"}
                  size={26}
                  color={earned ? C.navy : C.navySoft}
                />
              </View>
              <Text
                style={[styles.badgeLabel, !earned && styles.badgeLabelLocked]}
                numberOfLines={2}
              >
                {cat.badge}
              </Text>
            </View>
          );
        })}
      </View>

      <View style={{ height: 32 }} />
    </Animated.View>
  );

  const renderQuiz = () => {
    if (!currentQuiz) return null;
    const total = run.quizIds.length;
    const answered = selected !== null;
    const isCorrect = answered && selected === currentQuiz.correct_index;
    const cat = questCategories.find(
      (c) => c.id === currentQuiz.category_id
    );

    return (
      <Animated.View
        style={{
          opacity: quizAnim,
          transform: [{ translateY: slide(quizAnim, 16) }],
        }}
      >
        {/* progress bar */}
        <View style={styles.quizTopBar}>
          <Text style={styles.quizProgressText}>
            Question {qIndex + 1} of {total}
          </Text>
          <View style={styles.quizProgressBar}>
            <View
              style={[
                styles.quizProgressFill,
                { width: `${((qIndex + (answered ? 1 : 0)) / total) * 100}%` },
              ]}
            />
          </View>
        </View>

        {/* scenario card */}
        <View style={styles.scenarioCard}>
          <View style={styles.scenarioTagRow}>
            <View style={styles.scenarioTag}>
              <Ionicons name={cat?.icon || "help-outline"} size={12} color={C.navy} />
              <Text style={styles.scenarioTagText}>{cat?.name}</Text>
            </View>
            <Text style={styles.scenarioEyebrow}>Scenario</Text>
          </View>
          <Text style={styles.scenarioText}>{currentQuiz.scenario_text}</Text>
        </View>

        {/* options */}
        <Text style={styles.optionsLabel}>What's the correct call?</Text>
        {currentQuiz.options.map((opt, idx) => {
          const optionCorrect = idx === currentQuiz.correct_index;
          const optionSelected = selected === idx;
          let optStyle = styles.optionRow;
          let letterStyle = styles.optionLetter;
          let textStyle = styles.optionText;
          let letterContent = LETTERS[idx];

          if (answered) {
            if (optionSelected && optionCorrect) {
              optStyle = [styles.optionRow, styles.optionCorrect];
              letterStyle = [styles.optionLetter, styles.optionLetterCorrect];
              textStyle = [styles.optionText, styles.optionTextCorrect];
            } else if (optionSelected && !optionCorrect) {
              optStyle = [styles.optionRow, styles.optionWrong];
              letterStyle = [styles.optionLetter, styles.optionLetterWrong];
              textStyle = [styles.optionText, styles.optionTextWrong];
            } else if (!optionSelected && optionCorrect) {
              optStyle = [styles.optionRow, styles.optionRevealCorrect];
              letterStyle = [styles.optionLetter, styles.optionLetterReveal];
              textStyle = [styles.optionText, styles.optionTextReveal];
            } else {
              optStyle = [styles.optionRow, styles.optionDimmed];
              letterStyle = [styles.optionLetter, styles.optionLetterDim];
              textStyle = [styles.optionText, styles.optionTextDim];
            }
          }

          return (
            <TouchableOpacity
              key={idx}
              style={optStyle}
              activeOpacity={0.7}
              disabled={answered}
              onPress={() => chooseOption(idx)}
            >
              <View style={letterStyle}>
                {answered && optionCorrect ? (
                  <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                ) : answered && optionSelected && !optionCorrect ? (
                  <Ionicons name="close" size={14} color="#FFFFFF" />
                ) : (
                  <Text style={styles.optionLetterText}>{letterContent}</Text>
                )}
              </View>
              <Text style={textStyle}>{opt}</Text>
            </TouchableOpacity>
          );
        })}

        {/* instant feedback */}
        {answered && (
          <Animated.View
            style={[
              styles.feedbackCard,
              isCorrect ? styles.feedbackCorrect : styles.feedbackWrong,
              {
                opacity: feedbackAnim,
                transform: [{ translateY: slide(feedbackAnim, 12) }],
              },
            ]}
          >
            <View style={styles.feedbackHeader}>
              <Ionicons
                name={isCorrect ? "checkmark-circle" : "information-circle"}
                size={18}
                color={isCorrect ? C.green : C.red}
              />
              <Text
                style={[
                  styles.feedbackTitle,
                  { color: isCorrect ? C.green : C.red },
                ]}
              >
                {isCorrect ? "Correct!" : "Not quite"}
              </Text>
            </View>
            <Text style={styles.feedbackExplanation}>
              {currentQuiz.explanation}
            </Text>
            <TouchableOpacity
              style={styles.feedbackLink}
              activeOpacity={0.7}
              onPress={() => handleViewByLaw(currentQuiz.related_bylaw_id)}
            >
              <Ionicons name="document-text-outline" size={14} color={C.navy} />
              <Text style={styles.feedbackLinkText}>View Full By-Law</Text>
              <Ionicons name="chevron-forward" size={12} color={C.navy} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.continueButton}
              activeOpacity={0.85}
              onPress={goNext}
            >
              <Text style={styles.continueButtonText}>
                {qIndex + 1 < total ? "Continue" : "See Results"}
              </Text>
              <Ionicons name="arrow-forward" size={16} color={C.navy} />
            </TouchableOpacity>
          </Animated.View>
        )}
      </Animated.View>
    );
  };

  const renderResult = () => {
    if (!run) return null;
    const total = run.quizIds.length;
    const perfect = score === total;
    const badgeCat = earnedBadge
      ? questCategories.find((c) => c.id === earnedBadge)
      : null;

    return (
      <Animated.View
        style={{
          opacity: resultAnim,
          transform: [{ translateY: slide(resultAnim, 20) }],
        }}
      >
        <View style={styles.resultCard}>
          <View
            style={[
              styles.scoreCircle,
              { borderColor: perfect ? C.green : C.navy },
            ]}
          >
            <Text
              style={[styles.scoreValue, { color: perfect ? C.green : C.navy }]}
            >
              {score}/{total}
            </Text>
          </View>

          {badgeCat ? (
            <View style={styles.resultBadgeBlock}>
              <View style={styles.resultBadgeCircle}>
                <Ionicons name={badgeCat.badgeIcon} size={30} color={C.navy} />
              </View>
              <Text style={styles.resultBadgeEyebrow}>Badge Earned!</Text>
              <Text style={styles.resultBadgeName}>{badgeCat.badge}</Text>
            </View>
          ) : run.kind === "daily" ? (
            <View style={styles.resultBadgeBlock}>
              <View style={styles.resultBadgeCircle}>
                <Ionicons name="flame" size={30} color={C.navy} />
              </View>
              <Text style={styles.resultBadgeEyebrow}>Daily Complete</Text>
              <Text style={styles.resultBadgeName}>
                {progress.streak} day streak
              </Text>
            </View>
          ) : (
            <View style={styles.resultBadgeBlock}>
              <View style={styles.resultBadgeCircle}>
                <Ionicons name="checkmark-done" size={30} color={C.navy} />
              </View>
              <Text style={styles.resultBadgeEyebrow}>Quest Complete</Text>
              <Text style={styles.resultBadgeName}>{run.title}</Text>
            </View>
          )}

          <Text style={styles.resultBlurb}>
            {perfect
              ? "Perfect run! You clearly know this by-law inside out."
              : "Nice work. Review the explanations and try another quest."}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.primaryButton}
          activeOpacity={0.85}
          onPress={nextQuest}
        >
          <Ionicons name="play-circle-outline" size={18} color="#FFFFFF" />
          <Text style={styles.primaryButtonText}>Next Quest</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          activeOpacity={0.85}
          onPress={backToHub}
        >
          <Text style={styles.secondaryButtonText}>Back to Hub</Text>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const titleText =
    view === "quiz" && run
      ? run.title
      : view === "result" && run
      ? run.title
      : "By-Law Quests";

  return (
    <Animated.View
      style={[
        styles.overlay,
        { transform: [{ translateX: entrance }] },
      ]}
    >
      <StatusBar barStyle="light-content" backgroundColor={C.navy} />
      <SafeAreaView style={styles.safeArea}>
        {/* header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.headerBack}
            activeOpacity={0.7}
            onPress={view === "hub" ? onClose : backToHub}
          >
            <Ionicons
              name={view === "hub" ? "close" : "chevron-back"}
              size={22}
              color="#FFFFFF"
            />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerEyebrow}>Play & Learn</Text>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {titleText}
            </Text>
          </View>
          <View style={styles.headerPill}>
            <Ionicons name="trophy-outline" size={12} color={C.navy} />
            <Text style={styles.headerPillText}>
              {progress.badges.length}/{totalBadges}
            </Text>
          </View>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {view === "hub" && renderHub()}
          {view === "quiz" && renderQuiz()}
          {view === "result" && renderResult()}
        </ScrollView>
      </SafeAreaView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: C.neutral,
    zIndex: 99999,
  },
  safeArea: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: C.navy,
    paddingTop: Platform.OS === "ios" ? 48 : 20,
    paddingBottom: 18,
    paddingHorizontal: 18,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  headerBack: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
  },
  headerCenter: { flex: 1, alignItems: "center", marginHorizontal: 10 },
  headerEyebrow: {
    fontSize: 10,
    fontWeight: "700",
    color: C.yellow,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -0.3,
  },
  headerPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.yellow,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
  },
  headerPillText: {
    fontSize: 11,
    fontWeight: "800",
    color: C.navy,
    marginLeft: 5,
  },
  scrollView: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 60 },

  // hub: summary strip
  summaryStrip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.surface,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 16,
  },
  summaryItem: { flex: 1, flexDirection: "row", alignItems: "center" },
  summaryText: {
    fontSize: 12,
    fontWeight: "600",
    color: C.navy,
    marginLeft: 6,
    flexShrink: 1,
  },
  summaryDivider: { width: 1, height: 20, backgroundColor: C.border, marginHorizontal: 4 },

  // hub: daily banner
  dailyBanner: {
    backgroundColor: C.yellow,
    borderRadius: 22,
    padding: 18,
    marginBottom: 22,
    shadowColor: C.yellow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 14,
    elevation: 6,
  },
  dailyTop: { flexDirection: "row", alignItems: "center" },
  dailyIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.55)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  dailyTextWrap: { flex: 1 },
  dailyEyebrow: {
    fontSize: 10,
    fontWeight: "800",
    color: C.navy,
    opacity: 0.7,
    letterSpacing: 1.1,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  dailyTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: C.navy,
    letterSpacing: -0.3,
    marginBottom: 3,
  },
  dailySubtitle: { fontSize: 12, color: C.navy, opacity: 0.75, fontWeight: "500" },
  dailyFooter: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,48,85,0.15)",
  },
  dailyCta: {
    flex: 1,
    fontSize: 13,
    fontWeight: "800",
    color: C.navy,
  },
  dailyDoneTag: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  dailyDoneText: { fontSize: 12, fontWeight: "700", color: C.navy, marginLeft: 5 },

  // section headers
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
    marginTop: 4,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: C.navy,
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  sectionCount: {
    fontSize: 12,
    fontWeight: "600",
    color: C.navySoft,
    backgroundColor: C.surfaceTint,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },

  // quest rows
  questRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.surface,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: C.border,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  questIconWrap: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: C.surfaceTint,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
    borderWidth: 1,
    borderColor: C.border,
  },
  questTextWrap: { flex: 1 },
  questTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: C.navy,
    marginBottom: 2,
    letterSpacing: -0.2,
  },
  questSub: { fontSize: 11, color: C.navySoft, fontWeight: "500", marginBottom: 8 },
  questProgressRow: { flexDirection: "row", alignItems: "center" },
  questProgressBar: {
    flex: 1,
    height: 5,
    backgroundColor: C.surfaceTint,
    borderRadius: 3,
    marginRight: 8,
    overflow: "hidden",
  },
  questProgressFill: {
    height: "100%",
    backgroundColor: C.navy,
    borderRadius: 3,
  },
  questProgressText: { fontSize: 11, fontWeight: "700", color: C.navySoft },
  questBadgeTag: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: C.yellow,
    alignItems: "center",
    justifyContent: "center",
  },

  // badge shelf
  badgeShelf: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  badgeCell: {
    width: (SCREEN_WIDTH - 40 - 24) / 3,
    alignItems: "center",
    marginBottom: 16,
  },
  badgeCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
    borderWidth: 1,
  },
  badgeEarned: {
    backgroundColor: C.yellow,
    borderColor: "rgba(0,48,85,0.1)",
    shadowColor: C.yellow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 3,
  },
  badgeLocked: {
    backgroundColor: C.surfaceTint,
    borderColor: C.border,
  },
  badgeLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: C.navy,
    textAlign: "center",
    lineHeight: 13,
  },
  badgeLabelLocked: { color: C.navySoft, fontWeight: "500" },

  // quiz view
  quizTopBar: { marginBottom: 18 },
  quizProgressText: {
    fontSize: 12,
    fontWeight: "700",
    color: C.navySoft,
    marginBottom: 8,
    letterSpacing: 0.4,
  },
  quizProgressBar: {
    height: 6,
    backgroundColor: C.surfaceTint,
    borderRadius: 3,
    overflow: "hidden",
  },
  quizProgressFill: {
    height: "100%",
    backgroundColor: C.navy,
    borderRadius: 3,
  },

  scenarioCard: {
    backgroundColor: C.surface,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 18,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  scenarioTagRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  scenarioTag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.surfaceTint,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
  },
  scenarioTagText: {
    fontSize: 10,
    fontWeight: "700",
    color: C.navy,
    marginLeft: 5,
    letterSpacing: 0.3,
  },
  scenarioEyebrow: {
    fontSize: 10,
    fontWeight: "700",
    color: C.navySoft,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  scenarioText: {
    fontSize: 16,
    fontWeight: "600",
    color: C.navy,
    lineHeight: 23,
    letterSpacing: -0.2,
  },

  optionsLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: C.navySoft,
    marginBottom: 10,
    letterSpacing: 0.4,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.surface,
    borderRadius: 16,
    paddingVertical: 15,
    paddingHorizontal: 14,
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: C.border,
  },
  optionLetter: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: C.surfaceTint,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  optionLetterText: {
    fontSize: 13,
    fontWeight: "800",
    color: C.navy,
  },
  optionText: { fontSize: 15, fontWeight: "600", color: C.navy, flex: 1 },

  optionCorrect: { borderColor: C.green, backgroundColor: C.greenSoft },
  optionLetterCorrect: { backgroundColor: C.green },
  optionTextCorrect: { color: C.green },

  optionWrong: { borderColor: C.red, backgroundColor: C.redSoft },
  optionLetterWrong: { backgroundColor: C.red },
  optionTextWrong: { color: C.red },

  optionRevealCorrect: { borderColor: C.green, backgroundColor: C.greenSoft },
  optionLetterReveal: { backgroundColor: C.green },
  optionTextReveal: { color: C.green },

  optionDimmed: { opacity: 0.5 },
  optionLetterDim: { backgroundColor: C.surfaceTint },
  optionTextDim: { color: C.navySoft },

  // feedback card
  feedbackCard: {
    borderRadius: 20,
    padding: 18,
    marginTop: 8,
    borderWidth: 1.5,
  },
  feedbackCorrect: { backgroundColor: C.greenSoft, borderColor: C.green },
  feedbackWrong: { backgroundColor: C.redSoft, borderColor: C.red },
  feedbackHeader: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  feedbackTitle: {
    fontSize: 15,
    fontWeight: "800",
    marginLeft: 8,
    letterSpacing: -0.2,
  },
  feedbackExplanation: {
    fontSize: 14,
    color: C.navy,
    lineHeight: 20,
    fontWeight: "500",
    marginBottom: 14,
  },
  feedbackLink: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.surface,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: C.border,
  },
  feedbackLinkText: {
    flex: 1,
    fontSize: 13,
    fontWeight: "700",
    color: C.navy,
    marginLeft: 8,
  },
  continueButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: C.navy,
    borderRadius: 14,
    paddingVertical: 15,
  },
  continueButtonText: {
    fontSize: 15,
    fontWeight: "800",
    color: "#FFFFFF",
    marginRight: 8,
  },

  // result view
  resultCard: {
    backgroundColor: C.surface,
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 18,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  scoreCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 4,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  scoreValue: { fontSize: 26, fontWeight: "800", letterSpacing: -0.5 },
  resultBadgeBlock: { alignItems: "center", marginBottom: 16 },
  resultBadgeCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: C.yellow,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
    shadowColor: C.yellow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 3,
  },
  resultBadgeEyebrow: {
    fontSize: 11,
    fontWeight: "800",
    color: C.navySoft,
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  resultBadgeName: {
    fontSize: 18,
    fontWeight: "800",
    color: C.navy,
    letterSpacing: -0.3,
  },
  resultBlurb: {
    fontSize: 13,
    color: C.navySoft,
    textAlign: "center",
    lineHeight: 19,
    fontWeight: "500",
  },
  primaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: C.navy,
    borderRadius: 16,
    paddingVertical: 16,
    marginBottom: 10,
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: "800",
    color: "#FFFFFF",
    marginLeft: 8,
  },
  secondaryButton: {
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    paddingVertical: 14,
    borderWidth: 1.5,
    borderColor: C.border,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: C.navy,
  },
});
