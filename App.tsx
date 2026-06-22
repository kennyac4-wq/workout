import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo, useState } from "react";
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  absExercises,
  armExercises,
  Exercise,
  meals,
  WorkoutType,
} from "./src/data";

type Screen = "home" | "arms" | "abs" | "meals";
type CompletionMap = Record<string, boolean>;
type WorkoutLog = Record<string, WorkoutType[]>;

const COLORS = {
  ink: "#18202A",
  muted: "#66717E",
  cream: "#F7F5EF",
  white: "#FFFFFF",
  orange: "#F46D3C",
  orangeSoft: "#FFE8DE",
  blue: "#315C75",
  blueSoft: "#DDECF2",
  green: "#3C7356",
  greenSoft: "#E2F0E8",
  line: "#E3E0D9",
  yellow: "#F8C65B",
};

const STORAGE_COMPLETIONS = "trainer.exercise-completions.v1";
const STORAGE_LOG = "trainer.workout-log.v1";

function dateKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function getWeekDays() {
  const today = new Date();
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    return {
      key: dateKey(date),
      day: date.toLocaleDateString("en-US", { weekday: "short" }).slice(0, 1),
      number: date.getDate(),
      isToday: index === 6,
    };
  });
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [activeWorkout, setActiveWorkout] = useState<WorkoutType | null>(null);
  const [completions, setCompletions] = useState<CompletionMap>({});
  const [workoutLog, setWorkoutLog] = useState<WorkoutLog>({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem(STORAGE_COMPLETIONS),
      AsyncStorage.getItem(STORAGE_LOG),
    ])
      .then(([savedCompletions, savedLog]) => {
        if (savedCompletions) setCompletions(JSON.parse(savedCompletions));
        if (savedLog) setWorkoutLog(JSON.parse(savedLog));
      })
      .catch(() => undefined)
      .finally(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (hydrated) {
      AsyncStorage.setItem(STORAGE_COMPLETIONS, JSON.stringify(completions)).catch(
        () => undefined,
      );
    }
  }, [completions, hydrated]);

  useEffect(() => {
    if (hydrated) {
      AsyncStorage.setItem(STORAGE_LOG, JSON.stringify(workoutLog)).catch(
        () => undefined,
      );
    }
  }, [workoutLog, hydrated]);

  const toggleExercise = (id: string) => {
    setCompletions((current) => ({ ...current, [id]: !current[id] }));
  };

  const finishWorkout = (type: WorkoutType, exercises: Exercise[]) => {
    const today = dateKey();
    setCompletions((current) => ({
      ...current,
      ...Object.fromEntries(exercises.map((exercise) => [exercise.id, true])),
    }));
    setWorkoutLog((current) => ({
      ...current,
      [today]: Array.from(new Set([...(current[today] ?? []), type])),
    }));
    setActiveWorkout(null);
  };

  if (activeWorkout) {
    return (
      <WorkoutPlayer
        type={activeWorkout}
        exercises={activeWorkout === "arms" ? armExercises : absExercises}
        onClose={() => setActiveWorkout(null)}
        onFinish={finishWorkout}
      />
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <View style={styles.app}>
        {screen === "home" && (
          <HomeScreen
            onNavigate={setScreen}
            workoutLog={workoutLog}
            completions={completions}
          />
        )}
        {screen === "arms" && (
          <WorkoutScreen
            type="arms"
            exercises={armExercises}
            completions={completions}
            onToggle={toggleExercise}
            onStart={() => setActiveWorkout("arms")}
          />
        )}
        {screen === "abs" && (
          <WorkoutScreen
            type="abs"
            exercises={absExercises}
            completions={completions}
            onToggle={toggleExercise}
            onStart={() => setActiveWorkout("abs")}
          />
        )}
        {screen === "meals" && <MealScreen />}
        <BottomNav screen={screen} onNavigate={setScreen} />
      </View>
    </SafeAreaView>
  );
}

function HomeScreen({
  onNavigate,
  workoutLog,
  completions,
}: {
  onNavigate: (screen: Screen) => void;
  workoutLog: WorkoutLog;
  completions: CompletionMap;
}) {
  const week = useMemo(getWeekDays, [workoutLog]);
  const completedCount = Object.values(completions).filter(Boolean).length;
  const workoutsThisWeek = week.reduce(
    (total, day) => total + (workoutLog[day.key]?.length ?? 0),
    0,
  );

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.screenContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.eyebrowRow}>
        <Text style={styles.eyebrow}>ARM & ABS TRAINER</Text>
        <View style={styles.levelPill}>
          <Text style={styles.levelText}>BEGINNER</Text>
        </View>
      </View>
      <Text style={styles.heroTitle}>Train strong. Play strong.</Text>
      <Text style={styles.heroSubtitle}>
        Short workouts to build basketball strength, one rep at a time.
      </Text>

      <View style={styles.streakCard}>
        <View style={styles.streakTopRow}>
          <View>
            <Text style={styles.sectionKicker}>THIS WEEK</Text>
            <Text style={styles.streakTitle}>
              {workoutsThisWeek === 0
                ? "Ready for your first win?"
                : `${workoutsThisWeek} workout${workoutsThisWeek === 1 ? "" : "s"} done`}
            </Text>
          </View>
          <Text style={styles.progressScore}>{completedCount}</Text>
        </View>
        <View style={styles.weekRow}>
          {week.map((day) => {
            const done = Boolean(workoutLog[day.key]?.length);
            return (
              <View key={day.key} style={styles.dayColumn}>
                <Text style={styles.dayLabel}>{day.day}</Text>
                <View
                  style={[
                    styles.dayDot,
                    done && styles.dayDotDone,
                    day.isToday && !done && styles.dayDotToday,
                  ]}
                >
                  <Text style={[styles.dayNumber, done && styles.dayNumberDone]}>
                    {done ? "OK" : day.number}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      </View>

      <Text style={styles.sectionTitle}>Choose your focus</Text>
      <HomeCard
        label="ARM WORKOUT"
        title="Build shooting power"
        detail="8 moves  |  About 20 min"
        accent={COLORS.orange}
        soft={COLORS.orangeSoft}
        mark="ARM"
        onPress={() => onNavigate("arms")}
      />
      <HomeCard
        label="ABS WORKOUT"
        title="Build a strong core"
        detail="7 moves  |  About 15 min"
        accent={COLORS.blue}
        soft={COLORS.blueSoft}
        mark="CORE"
        onPress={() => onNavigate("abs")}
      />
      <HomeCard
        label="MEAL PLANS"
        title="Fuel your game"
        detail="Vegetarian  |  Grab-and-go"
        accent={COLORS.green}
        soft={COLORS.greenSoft}
        mark="FUEL"
        onPress={() => onNavigate("meals")}
      />

      <View style={styles.coachNote}>
        <Text style={styles.coachBadge}>COACH TIP</Text>
        <Text style={styles.coachText}>
          Great players grow with good form, rest, water, and consistency. Stop if
          a move hurts and ask an adult or coach for help.
        </Text>
      </View>
    </ScrollView>
  );
}

function HomeCard({
  label,
  title,
  detail,
  accent,
  soft,
  mark,
  onPress,
}: {
  label: string;
  title: string;
  detail: string;
  accent: string;
  soft: string;
  mark: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.homeCard, pressed && styles.pressed]}
    >
      <View style={[styles.cardMark, { backgroundColor: soft }]}>
        <Text style={[styles.cardMarkText, { color: accent }]}>{mark}</Text>
      </View>
      <View style={styles.cardCopy}>
        <Text style={[styles.cardLabel, { color: accent }]}>{label}</Text>
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardDetail}>{detail}</Text>
      </View>
      <View style={[styles.arrowCircle, { backgroundColor: accent }]}>
        <Text style={styles.arrowText}>{">"}</Text>
      </View>
    </Pressable>
  );
}

function WorkoutScreen({
  type,
  exercises,
  completions,
  onToggle,
  onStart,
}: {
  type: WorkoutType;
  exercises: Exercise[];
  completions: CompletionMap;
  onToggle: (id: string) => void;
  onStart: () => void;
}) {
  const isArms = type === "arms";
  const color = isArms ? COLORS.orange : COLORS.blue;
  const mainMoves = exercises.filter((exercise) => !exercise.addOn);
  const addOns = exercises.filter((exercise) => exercise.addOn);
  const doneCount = exercises.filter((exercise) => completions[exercise.id]).length;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.screenContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.workoutHero, { backgroundColor: color }]}>
        <Text style={styles.workoutEyebrow}>
          {isArms ? "STRENGTH + SHOOTING" : "BALANCE + CONTROL"}
        </Text>
        <Text style={styles.workoutTitle}>
          {isArms ? "Arm Workout" : "Abs Workout"}
        </Text>
        <Text style={styles.workoutIntro}>
          {isArms
            ? "Build strong passes, steady shots, and confident arms."
            : "Build the strong center every basketball move starts from."}
        </Text>
        <View style={styles.heroMetaRow}>
          <Text style={styles.heroMeta}>{exercises.length} MOVES</Text>
          <Text style={styles.heroMeta}>{isArms ? "20 MIN" : "15 MIN"}</Text>
          <Text style={styles.heroMeta}>{doneCount}/{exercises.length} DONE</Text>
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={onStart}
        style={({ pressed }) => [
          styles.startButton,
          { backgroundColor: color },
          pressed && styles.pressed,
        ]}
      >
        <Text style={styles.startIcon}>{">"}</Text>
        <View>
          <Text style={styles.startTitle}>Start Workout</Text>
          <Text style={styles.startDetail}>Step-by-step mode</Text>
        </View>
      </Pressable>

      <Text style={styles.sectionTitle}>Strength moves</Text>
      {mainMoves.map((exercise, index) => (
        <ExerciseCard
          key={exercise.id}
          exercise={exercise}
          number={index + 1}
          color={color}
          completed={Boolean(completions[exercise.id])}
          onToggle={() => onToggle(exercise.id)}
        />
      ))}

      <View style={styles.addOnHeader}>
        <Text style={[styles.addOnBadge, { color, borderColor: color }]}>BONUS</Text>
        <View style={styles.addOnCopy}>
          <Text style={styles.sectionTitle}>Basketball add-ons</Text>
          <Text style={styles.sectionSubtitle}>Turn new strength into game skills.</Text>
        </View>
      </View>
      {addOns.map((exercise, index) => (
        <ExerciseCard
          key={exercise.id}
          exercise={exercise}
          number={mainMoves.length + index + 1}
          color={color}
          completed={Boolean(completions[exercise.id])}
          onToggle={() => onToggle(exercise.id)}
        />
      ))}
    </ScrollView>
  );
}

function ExerciseCard({
  exercise,
  number,
  color,
  completed,
  onToggle,
}: {
  exercise: Exercise;
  number: number;
  color: string;
  completed: boolean;
  onToggle: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  return (
    <View style={[styles.exerciseCard, completed && styles.exerciseCardDone]}>
      <Pressable
        accessibilityRole="button"
        onPress={() => setExpanded((current) => !current)}
        style={styles.exerciseTop}
      >
        <View style={[styles.exerciseNumber, { backgroundColor: color }]}>
          <Text style={styles.exerciseNumberText}>{number}</Text>
        </View>
        <View style={styles.exerciseCopy}>
          <Text style={styles.exerciseName}>{exercise.name}</Text>
          <Text style={[styles.prescription, { color }]}>{exercise.prescription}</Text>
        </View>
        <Text style={styles.expandIcon}>{expanded ? "-" : "+"}</Text>
      </Pressable>
      {expanded && (
        <View style={styles.instructions}>
          <Text style={styles.howLabel}>HOW TO</Text>
          {exercise.steps.map((step, index) => (
            <View style={styles.instructionRow} key={step}>
              <Text style={[styles.stepNumber, { color }]}>{index + 1}.</Text>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
          {exercise.tip && (
            <View style={[styles.tipBox, { borderLeftColor: color }]}>
              <Text style={styles.tipText}>
                <Text style={{ color, fontWeight: "800" }}>TIP  </Text>
                {exercise.tip}
              </Text>
            </View>
          )}
        </View>
      )}
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: completed }}
        onPress={onToggle}
        style={styles.checkRow}
      >
        <View style={[styles.checkbox, completed && { backgroundColor: color, borderColor: color }]}>
          {completed && <Text style={styles.checkmark}>OK</Text>}
        </View>
        <Text style={[styles.checkText, completed && styles.checkTextDone]}>
          {completed ? "Completed" : "Mark as complete"}
        </Text>
      </Pressable>
    </View>
  );
}

function MealScreen() {
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.screenContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.workoutHero, { backgroundColor: COLORS.green }]}>
        <Text style={styles.workoutEyebrow}>VEGETARIAN FUEL</Text>
        <Text style={styles.workoutTitle}>Easy Meal Plans</Text>
        <Text style={styles.workoutIntro}>
          No eggs, meat, or fish. Just simple food that helps you grow and recover.
        </Text>
      </View>

      <View style={styles.fuelRuleCard}>
        <Text style={styles.fuelRuleTitle}>The simple game plan</Text>
        <Text style={styles.fuelRuleText}>Protein + energy food + fruit or veggie</Text>
        <Text style={styles.fuelExample}>Example: yogurt + granola + banana</Text>
      </View>

      {meals.map((meal, index) => (
        <View style={styles.mealCard} key={meal.title}>
          <View style={styles.mealHeader}>
            <View style={styles.mealNumber}>
              <Text style={styles.mealNumberText}>{index + 1}</Text>
            </View>
            <View>
              <Text style={styles.mealTitle}>{meal.title}</Text>
              <Text style={styles.mealSubtitle}>{meal.subtitle}</Text>
            </View>
          </View>
          {meal.items.map((item) => (
            <View style={styles.mealRow} key={item}>
              <View style={styles.foodDot} />
              <Text style={styles.mealItem}>{item}</Text>
            </View>
          ))}
        </View>
      ))}

      <Text style={styles.sectionTitle}>Four fuel rules</Text>
      {[
        ["1", "Choose protein", "Yogurt, milk, nuts, beans, paneer, and tofu help muscles recover."],
        ["2", "Carry water", "Sip throughout the day, especially before and after practice."],
        ["3", "Eat after workouts", "Have a snack or meal soon after training to recharge."],
        ["4", "Keep it consistent", "Simple foods you eat regularly beat a complicated plan."],
      ].map(([number, title, body]) => (
        <View style={styles.ruleRow} key={number}>
          <Text style={styles.ruleNumber}>{number}</Text>
          <View style={styles.ruleCopy}>
            <Text style={styles.ruleTitle}>{title}</Text>
            <Text style={styles.ruleBody}>{body}</Text>
          </View>
        </View>
      ))}

      <View style={styles.parentNote}>
        <Text style={styles.parentNoteTitle}>A note for growing athletes</Text>
        <Text style={styles.parentNoteText}>
          You do not need special supplements. A parent, guardian, doctor, or coach
          can help if you have food allergies or questions about how much to eat.
        </Text>
      </View>
    </ScrollView>
  );
}

function WorkoutPlayer({
  type,
  exercises,
  onClose,
  onFinish,
}: {
  type: WorkoutType;
  exercises: Exercise[];
  onClose: () => void;
  onFinish: (type: WorkoutType, exercises: Exercise[]) => void;
}) {
  const [index, setIndex] = useState(0);
  const exercise = exercises[index];
  const [secondsLeft, setSecondsLeft] = useState(exercise?.timerSeconds ?? 0);
  const [timerRunning, setTimerRunning] = useState(false);
  const color = type === "arms" ? COLORS.orange : COLORS.blue;

  useEffect(() => {
    setSecondsLeft(exercise?.timerSeconds ?? 0);
    setTimerRunning(false);
  }, [exercise]);

  useEffect(() => {
    if (!timerRunning || secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft, timerRunning]);

  if (!exercise) return null;
  const isLast = index === exercises.length - 1;

  return (
    <SafeAreaView style={[styles.playerSafe, { backgroundColor: color }]}>
      <StatusBar style="light" />
      <View style={styles.playerHeader}>
        <Pressable onPress={onClose} hitSlop={12} style={styles.closeButton}>
          <Text style={styles.closeText}>X</Text>
        </Pressable>
        <Text style={styles.playerHeaderText}>
          {type === "arms" ? "ARM WORKOUT" : "ABS WORKOUT"}
        </Text>
        <Text style={styles.playerCount}>{index + 1}/{exercises.length}</Text>
      </View>
      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            { width: `${((index + 1) / exercises.length) * 100}%` },
          ]}
        />
      </View>

      <ScrollView contentContainerStyle={styles.playerBody}>
        <Text style={[styles.playerStage, { color }]}>
          {exercise.addOn ? "BASKETBALL ADD-ON" : "STRENGTH MOVE"}
        </Text>
        <Text style={styles.playerTitle}>{exercise.name}</Text>
        <Text style={[styles.playerPrescription, { color }]}>
          {exercise.prescription}
        </Text>

        {exercise.timerSeconds ? (
          <View style={[styles.timerCircle, { borderColor: color }]}>
            <Text style={styles.timerNumber}>{secondsLeft}</Text>
            <Text style={styles.timerUnit}>SECONDS</Text>
          </View>
        ) : (
          <View style={[styles.repBadge, { backgroundColor: color }]}>
            <Text style={styles.repBadgeTop}>YOUR GOAL</Text>
            <Text style={styles.repBadgeText}>{exercise.prescription}</Text>
          </View>
        )}

        <View style={styles.playerInstructionCard}>
          <Text style={styles.howLabel}>HOW TO DO IT</Text>
          {exercise.steps.map((step, stepIndex) => (
            <View style={styles.playerStepRow} key={step}>
              <View style={[styles.playerStepNumber, { backgroundColor: color }]}>
                <Text style={styles.playerStepNumberText}>{stepIndex + 1}</Text>
              </View>
              <Text style={styles.playerStepText}>{step}</Text>
            </View>
          ))}
          {exercise.tip && (
            <View style={[styles.playerTip, { backgroundColor: `${color}18` }]}>
              <Text style={[styles.playerTipLabel, { color }]}>COACH TIP</Text>
              <Text style={styles.playerTipText}>{exercise.tip}</Text>
            </View>
          )}
        </View>
      </ScrollView>

      <View style={styles.playerFooter}>
        {exercise.timerSeconds && (
          <Pressable
            onPress={() => {
              if (secondsLeft === 0) setSecondsLeft(exercise.timerSeconds ?? 0);
              setTimerRunning((running) => !running);
            }}
            style={[styles.timerButton, { borderColor: color }]}
          >
            <Text style={[styles.timerButtonText, { color }]}>
              {secondsLeft === 0 ? "Reset timer" : timerRunning ? "Pause timer" : "Start timer"}
            </Text>
          </Pressable>
        )}
        <Pressable
          onPress={() => (isLast ? onFinish(type, exercises) : setIndex(index + 1))}
          style={({ pressed }) => [
            styles.nextButton,
            { backgroundColor: color },
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.nextButtonText}>{isLast ? "Finish workout" : "Done - next move"}</Text>
          <Text style={styles.nextArrow}>{isLast ? "OK" : ">"}</Text>
        </Pressable>
        {index > 0 && (
          <Pressable onPress={() => setIndex(index - 1)} hitSlop={8}>
            <Text style={styles.backMove}>Back to previous move</Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}

function BottomNav({ screen, onNavigate }: { screen: Screen; onNavigate: (screen: Screen) => void }) {
  const items: { screen: Screen; short: string; label: string }[] = [
    { screen: "home", short: "HOME", label: "Home" },
    { screen: "arms", short: "ARM", label: "Arms" },
    { screen: "abs", short: "CORE", label: "Abs" },
    { screen: "meals", short: "FUEL", label: "Meals" },
  ];
  return (
    <View style={styles.nav}>
      {items.map((item) => {
        const active = screen === item.screen;
        return (
          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onNavigate(item.screen)}
            style={styles.navItem}
            key={item.screen}
          >
            <Text style={[styles.navShort, active && styles.navActive]}>{item.short}</Text>
            <Text style={[styles.navLabel, active && styles.navActive]}>{item.label}</Text>
            {active && <View style={styles.navIndicator} />}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.cream },
  app: { flex: 1 },
  screen: { flex: 1 },
  screenContent: { paddingHorizontal: 18, paddingTop: 18, paddingBottom: 112 },
  eyebrowRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 18 },
  eyebrow: { fontSize: 12, fontWeight: "900", letterSpacing: 1.4, color: COLORS.orange },
  levelPill: { backgroundColor: COLORS.blueSoft, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6 },
  levelText: { color: COLORS.blue, fontSize: 10, fontWeight: "900", letterSpacing: 0.8 },
  heroTitle: { color: COLORS.ink, fontSize: 36, lineHeight: 40, fontWeight: "900", letterSpacing: -1.4, maxWidth: 330 },
  heroSubtitle: { color: COLORS.muted, fontSize: 16, lineHeight: 23, marginTop: 10, marginBottom: 24, maxWidth: 350 },
  streakCard: { backgroundColor: COLORS.ink, borderRadius: 24, padding: 18, marginBottom: 28 },
  streakTopRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 17 },
  sectionKicker: { color: COLORS.yellow, fontSize: 10, fontWeight: "900", letterSpacing: 1.2, marginBottom: 5 },
  streakTitle: { color: COLORS.white, fontSize: 17, fontWeight: "800" },
  progressScore: { color: COLORS.yellow, fontSize: 30, fontWeight: "900" },
  weekRow: { flexDirection: "row", justifyContent: "space-between" },
  dayColumn: { alignItems: "center", gap: 6 },
  dayLabel: { color: "#AEB6BE", fontSize: 10, fontWeight: "800" },
  dayDot: { height: 34, width: 34, borderRadius: 17, backgroundColor: "#303945", alignItems: "center", justifyContent: "center" },
  dayDotDone: { backgroundColor: COLORS.orange },
  dayDotToday: { borderColor: COLORS.yellow, borderWidth: 2 },
  dayNumber: { color: COLORS.white, fontSize: 11, fontWeight: "800" },
  dayNumberDone: { fontSize: 9 },
  sectionTitle: { color: COLORS.ink, fontSize: 21, fontWeight: "900", letterSpacing: -0.4, marginBottom: 14 },
  sectionSubtitle: { color: COLORS.muted, fontSize: 13, marginTop: -8 },
  homeCard: { minHeight: 116, backgroundColor: COLORS.white, borderRadius: 22, flexDirection: "row", alignItems: "center", padding: 15, marginBottom: 12, borderWidth: 1, borderColor: COLORS.line },
  pressed: { opacity: 0.72, transform: [{ scale: 0.99 }] },
  cardMark: { width: 62, height: 72, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  cardMarkText: { fontSize: 12, fontWeight: "900", letterSpacing: 0.5 },
  cardCopy: { flex: 1, paddingHorizontal: 14 },
  cardLabel: { fontSize: 10, fontWeight: "900", letterSpacing: 1, marginBottom: 5 },
  cardTitle: { color: COLORS.ink, fontSize: 18, fontWeight: "900", marginBottom: 4 },
  cardDetail: { color: COLORS.muted, fontSize: 12 },
  arrowCircle: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  arrowText: { color: COLORS.white, fontSize: 19, fontWeight: "800", marginTop: -2 },
  coachNote: { marginTop: 12, backgroundColor: "#FFF3C9", borderRadius: 18, padding: 16 },
  coachBadge: { color: "#775510", fontSize: 10, fontWeight: "900", letterSpacing: 1, marginBottom: 7 },
  coachText: { color: "#594A29", fontSize: 13, lineHeight: 19 },
  workoutHero: { borderRadius: 26, padding: 22, marginBottom: 16 },
  workoutEyebrow: { color: "rgba(255,255,255,0.76)", fontSize: 10, fontWeight: "900", letterSpacing: 1.3, marginBottom: 9 },
  workoutTitle: { color: COLORS.white, fontSize: 34, fontWeight: "900", letterSpacing: -1, marginBottom: 8 },
  workoutIntro: { color: "rgba(255,255,255,0.88)", fontSize: 15, lineHeight: 21, maxWidth: 330 },
  heroMetaRow: { flexDirection: "row", gap: 9, marginTop: 18, flexWrap: "wrap" },
  heroMeta: { color: COLORS.white, fontSize: 9, fontWeight: "900", letterSpacing: 0.6, paddingHorizontal: 9, paddingVertical: 6, borderRadius: 12, backgroundColor: "rgba(0,0,0,0.14)" },
  startButton: { minHeight: 74, borderRadius: 20, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 13, marginBottom: 28 },
  startIcon: { color: COLORS.white, fontSize: 27, fontWeight: "900" },
  startTitle: { color: COLORS.white, fontSize: 18, fontWeight: "900" },
  startDetail: { color: "rgba(255,255,255,0.75)", fontSize: 11, marginTop: 2 },
  exerciseCard: { backgroundColor: COLORS.white, borderRadius: 20, borderWidth: 1, borderColor: COLORS.line, marginBottom: 12, overflow: "hidden" },
  exerciseCardDone: { opacity: 0.72 },
  exerciseTop: { flexDirection: "row", alignItems: "center", padding: 15 },
  exerciseNumber: { height: 38, width: 38, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  exerciseNumberText: { color: COLORS.white, fontWeight: "900", fontSize: 15 },
  exerciseCopy: { flex: 1, paddingHorizontal: 12 },
  exerciseName: { color: COLORS.ink, fontSize: 16, fontWeight: "900", marginBottom: 4 },
  prescription: { fontSize: 12, fontWeight: "800" },
  expandIcon: { color: COLORS.muted, fontSize: 23, fontWeight: "600" },
  instructions: { paddingHorizontal: 16, paddingBottom: 14, borderTopWidth: 1, borderTopColor: COLORS.line, paddingTop: 14 },
  howLabel: { color: COLORS.muted, fontSize: 10, fontWeight: "900", letterSpacing: 1.1, marginBottom: 10 },
  instructionRow: { flexDirection: "row", marginBottom: 7 },
  stepNumber: { width: 22, fontSize: 13, fontWeight: "900" },
  stepText: { flex: 1, color: COLORS.ink, fontSize: 14, lineHeight: 20 },
  tipBox: { backgroundColor: COLORS.cream, borderRadius: 9, borderLeftWidth: 3, padding: 11, marginTop: 8 },
  tipText: { color: COLORS.muted, fontSize: 12, lineHeight: 18 },
  checkRow: { minHeight: 45, borderTopWidth: 1, borderTopColor: COLORS.line, flexDirection: "row", alignItems: "center", paddingHorizontal: 16, gap: 9 },
  checkbox: { width: 21, height: 21, borderRadius: 7, borderWidth: 2, borderColor: "#BEC3C7", alignItems: "center", justifyContent: "center" },
  checkmark: { color: COLORS.white, fontSize: 7, fontWeight: "900" },
  checkText: { color: COLORS.muted, fontSize: 12, fontWeight: "700" },
  checkTextDone: { textDecorationLine: "line-through" },
  addOnHeader: { flexDirection: "row", alignItems: "center", marginTop: 20, marginBottom: 14 },
  addOnBadge: { fontSize: 9, fontWeight: "900", letterSpacing: 1, borderWidth: 1.5, borderRadius: 8, paddingHorizontal: 7, paddingVertical: 5, marginRight: 10 },
  addOnCopy: { flex: 1 },
  fuelRuleCard: { backgroundColor: COLORS.greenSoft, borderRadius: 20, padding: 18, marginBottom: 22 },
  fuelRuleTitle: { color: COLORS.green, fontSize: 11, fontWeight: "900", letterSpacing: 0.8, textTransform: "uppercase", marginBottom: 8 },
  fuelRuleText: { color: COLORS.ink, fontSize: 17, lineHeight: 23, fontWeight: "900" },
  fuelExample: { color: COLORS.muted, fontSize: 12, marginTop: 5 },
  mealCard: { backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.line, borderRadius: 20, padding: 17, marginBottom: 12 },
  mealHeader: { flexDirection: "row", alignItems: "center", gap: 11, marginBottom: 14 },
  mealNumber: { width: 38, height: 38, borderRadius: 12, backgroundColor: COLORS.green, alignItems: "center", justifyContent: "center" },
  mealNumberText: { color: COLORS.white, fontSize: 15, fontWeight: "900" },
  mealTitle: { color: COLORS.ink, fontSize: 18, fontWeight: "900" },
  mealSubtitle: { color: COLORS.green, fontSize: 11, fontWeight: "700", marginTop: 2 },
  mealRow: { flexDirection: "row", alignItems: "center", paddingVertical: 7, borderTopWidth: 1, borderTopColor: "#F1EFEA" },
  foodDot: { height: 7, width: 7, borderRadius: 4, backgroundColor: COLORS.yellow, marginRight: 11 },
  mealItem: { color: COLORS.ink, fontSize: 14, flex: 1 },
  ruleRow: { flexDirection: "row", backgroundColor: COLORS.white, borderRadius: 16, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: COLORS.line },
  ruleNumber: { color: COLORS.green, fontSize: 28, lineHeight: 30, fontWeight: "900", width: 38 },
  ruleCopy: { flex: 1 },
  ruleTitle: { color: COLORS.ink, fontSize: 14, fontWeight: "900", marginBottom: 3 },
  ruleBody: { color: COLORS.muted, fontSize: 12, lineHeight: 18 },
  parentNote: { backgroundColor: COLORS.ink, borderRadius: 20, padding: 18, marginTop: 12 },
  parentNoteTitle: { color: COLORS.white, fontSize: 15, fontWeight: "900", marginBottom: 7 },
  parentNoteText: { color: "#C9D0D6", fontSize: 12, lineHeight: 18 },
  nav: { position: "absolute", left: 12, right: 12, bottom: 9, height: 75, borderRadius: 24, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.line, flexDirection: "row", alignItems: "center", paddingHorizontal: 4, shadowColor: "#1B2530", shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.1, shadowRadius: 15, elevation: 8 },
  navItem: { flex: 1, height: 66, alignItems: "center", justifyContent: "center" },
  navShort: { color: "#9AA1A8", fontSize: 8, fontWeight: "900", letterSpacing: 0.5, marginBottom: 4 },
  navLabel: { color: "#8A929A", fontSize: 11, fontWeight: "700" },
  navActive: { color: COLORS.orange },
  navIndicator: { position: "absolute", bottom: 4, height: 3, width: 18, borderRadius: 2, backgroundColor: COLORS.orange },
  playerSafe: { flex: 1 },
  playerHeader: { height: 64, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 18 },
  closeButton: { width: 34, height: 34, borderRadius: 17, backgroundColor: "rgba(0,0,0,0.16)", alignItems: "center", justifyContent: "center" },
  closeText: { color: COLORS.white, fontSize: 13, fontWeight: "900" },
  playerHeaderText: { color: COLORS.white, fontSize: 11, fontWeight: "900", letterSpacing: 1.1 },
  playerCount: { color: COLORS.white, fontSize: 12, fontWeight: "900" },
  progressTrack: { height: 5, backgroundColor: "rgba(255,255,255,0.25)" },
  progressFill: { height: 5, backgroundColor: COLORS.white },
  playerBody: { backgroundColor: COLORS.cream, minHeight: "100%", padding: 22, paddingBottom: 210, alignItems: "center" },
  playerStage: { fontSize: 10, fontWeight: "900", letterSpacing: 1.3, marginTop: 8, marginBottom: 8 },
  playerTitle: { color: COLORS.ink, fontSize: 34, fontWeight: "900", textAlign: "center", letterSpacing: -1, marginBottom: 7 },
  playerPrescription: { fontSize: 16, fontWeight: "900", textAlign: "center", marginBottom: 22 },
  timerCircle: { width: 142, height: 142, borderRadius: 71, borderWidth: 8, backgroundColor: COLORS.white, alignItems: "center", justifyContent: "center", marginBottom: 22 },
  timerNumber: { color: COLORS.ink, fontSize: 54, lineHeight: 58, fontWeight: "900" },
  timerUnit: { color: COLORS.muted, fontSize: 9, fontWeight: "900", letterSpacing: 1.1 },
  repBadge: { width: "100%", borderRadius: 20, paddingVertical: 18, alignItems: "center", marginBottom: 22 },
  repBadgeTop: { color: "rgba(255,255,255,0.72)", fontSize: 9, fontWeight: "900", letterSpacing: 1.2, marginBottom: 4 },
  repBadgeText: { color: COLORS.white, fontSize: 20, fontWeight: "900" },
  playerInstructionCard: { width: "100%", backgroundColor: COLORS.white, borderRadius: 22, padding: 18, borderWidth: 1, borderColor: COLORS.line },
  playerStepRow: { flexDirection: "row", alignItems: "center", marginBottom: 13 },
  playerStepNumber: { width: 29, height: 29, borderRadius: 10, alignItems: "center", justifyContent: "center", marginRight: 11 },
  playerStepNumberText: { color: COLORS.white, fontSize: 12, fontWeight: "900" },
  playerStepText: { flex: 1, color: COLORS.ink, fontSize: 14, lineHeight: 20 },
  playerTip: { borderRadius: 14, padding: 13, marginTop: 3 },
  playerTipLabel: { fontSize: 9, fontWeight: "900", letterSpacing: 1, marginBottom: 5 },
  playerTipText: { color: COLORS.ink, fontSize: 12, lineHeight: 18 },
  playerFooter: { position: "absolute", left: 0, right: 0, bottom: 0, backgroundColor: COLORS.white, paddingHorizontal: 18, paddingTop: 12, paddingBottom: 14, borderTopWidth: 1, borderTopColor: COLORS.line },
  timerButton: { height: 40, borderRadius: 13, borderWidth: 1.5, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  timerButtonText: { fontSize: 12, fontWeight: "900" },
  nextButton: { minHeight: 56, borderRadius: 17, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 },
  nextButtonText: { color: COLORS.white, fontSize: 15, fontWeight: "900" },
  nextArrow: { color: COLORS.white, fontSize: 18, fontWeight: "900" },
  backMove: { color: COLORS.muted, fontSize: 11, fontWeight: "700", textAlign: "center", paddingTop: 9 },
});
