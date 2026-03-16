import { useState, useEffect } from "react";

// ─── TYPES ────────────────────────────────────────────────────────────────────

interface Exercise {
  name: string;
  sets?: string;
  reps?: string;
  work?: string;
  rest?: string;
  duration?: string;
  intensity?: string;
  note?: string;
}

interface Block {
  block: string;
  type: string;
  exercises: Exercise[];
}

interface SessionConfig {
  emoji: string;
  goal: string;
  duration: string;
  optimalTime: string;
  scienceNote: string;
  format: string;
  blockRest: string | null;
  structure: Block[];
  progressions: string[];
}

interface LoggedSession {
  id: number;
  type: string;
  intensity: string;
  notes: string;
  completedExercises: string[];
  duration: string;
  createdAt: string;
}

interface ProteinResult {
  low: string;
  high: string;
  kg: string;
}

interface ScienceItem {
  rank: string;
  label: string;
  impact: string;
  note: string;
}

interface ScheduleDay {
  day: string;
  session: string;
  emoji: string;
  note: string;
}

interface Supplement {
  name: string;
  timing: string;
  evidence: string;
  goal: string;
  why: string;
  dose: string;
  caution: string;
}

interface InsufficientItem {
  name: string;
  reason: string;
}

interface NutritionItem {
  label: string;
  value: string;
  note: string;
}

interface ProteinSource {
  food: string;
  protein: string;
}

interface WeightStorage {
  weight: string;
  unit: string;
}

// ─── REMINDER HELPERS ─────────────────────────────────────────────────────────

const getTodayKey = (): string => new Date().toISOString().slice(0, 10);

const getScheduledHour = (): number => {
  const day = new Date().getDay(); // 0 = Sun, 6 = Sat
  return day === 0 || day === 6 ? 10 : 8;
};

const getTodaySession = (): string => {
  const day = new Date().getDay();
  const map: Record<number, string> = { 1: "🏃 HIIT Run", 2: "💪 Upper Body", 3: "🧘 Active Recovery", 4: "🦵 Lower Body", 6: "🔥 Full Body Circuit" };
  return map[day] ?? "😴 Rest day — recover well";
};

// ─── SCIENCE-BASED SUPPLEMENTS ────────────────────────────────────────────────

const SUPPLEMENTS: Supplement[] = [
  {
    name: "Creatine Monohydrate",
    timing: "3–5g daily — any time, consistency matters more than timing",
    evidence: "✅ Strong",
    goal: "Strength · Muscle · Recovery",
    why: "Most researched supplement in sports science. Increases phosphocreatine availability, directly improving high-intensity output (pull-ups, sprints, dips). Meta-analyses consistently show 5–15% strength gains and lean mass increases. Safe for long-term use.",
    dose: "3–5g/day. No loading phase needed. Monohydrate is the only form with robust evidence — ignore 'advanced' variants.",
    caution: "Causes water retention in muscle tissue (not fat). Scale weight may increase 1–2kg initially — this is normal and beneficial.",
  },
  {
    name: "Caffeine",
    timing: "3–6mg/kg bodyweight, 30–60 min pre-workout",
    evidence: "✅ Strong",
    goal: "Performance · Fat Oxidation · HIIT Output",
    why: "Well-supported for increasing power output, endurance, and fat oxidation during exercise. Particularly effective for HIIT sessions. A 70kg person should take ~210–420mg — roughly 2–4 espressos.",
    dose: "3mg/kg is effective with fewer side effects. 6mg/kg is the upper evidence-supported range. Avoid within 6–8 hours of sleep.",
    caution: "Tolerance develops with daily use. Cycling (5 days on / 2 days off) helps maintain effectiveness. Do not use as a replacement for adequate sleep.",
  },
  {
    name: "Protein Supplementation (Whey/Casein)",
    timing: "Whey post-workout. Casein pre-sleep if daily protein target is hard to meet from food.",
    evidence: "✅ Strong",
    goal: "Muscle Protein Synthesis · Muscle Retention in Deficit",
    why: "Effective when whole food protein is insufficient to meet daily targets. Whey is rapidly absorbed — useful post-workout. Casein is slow-digesting — useful before sleep for overnight muscle protein synthesis.",
    dose: "Use only to bridge the gap to your daily target (1.6–2.2g/kg). Not necessary if hitting targets through food.",
    caution: "Supplements do not outperform equivalent protein from whole foods. Prioritise chicken, fish, eggs, Greek yoghurt, cottage cheese first.",
  },
  {
    name: "Vitamin D3",
    timing: "1000–2000 IU daily with a fatty meal",
    evidence: "⚠️ Moderate",
    goal: "Muscle Function · Immune Health · Hormonal Support",
    why: "Deficiency is extremely common, particularly in Iceland where sunlight is limited for much of the year. Deficiency is associated with reduced muscle function and testosterone levels.",
    dose: "1000–2000 IU/day is a safe, conservative dose. Testing blood levels (25-OH Vitamin D) is the most accurate approach — aim for 50–80 nmol/L.",
    caution: "Particularly relevant given your location in Iceland. High doses (>4000 IU/day) long-term without monitoring are not recommended.",
  },
  {
    name: "Omega-3 Fatty Acids (EPA/DHA)",
    timing: "2–3g combined EPA+DHA daily, with meals",
    evidence: "⚠️ Moderate",
    goal: "Recovery · Inflammation Reduction · Joint Health",
    why: "Evidence supports reduced exercise-induced muscle soreness and inflammation with consistent supplementation. Some studies show modest muscle protein synthesis benefits.",
    dose: "2–3g combined EPA+DHA per day. Check the EPA+DHA content specifically — not total fish oil volume.",
    caution: "Evidence is supportive but not conclusive for performance. Most consistent benefit is for recovery and inflammation.",
  },
  {
    name: "Beta-Alanine",
    timing: "3.2–6.4g daily, split into doses to reduce tingling",
    evidence: "⚠️ Moderate",
    goal: "Muscular Endurance · HIIT Capacity",
    why: "Increases muscle carnosine, buffering acid during high-intensity exercise. Most relevant for efforts lasting 1–4 minutes — directly applicable to your 6-minute EDT blocks and sprint intervals.",
    dose: "3.2g/day minimum effective dose. Split into 800mg doses to minimise paraesthesia. Takes 4+ weeks to saturate muscle carnosine.",
    caution: "Tingling sensation (paraesthesia) is harmless but uncomfortable at full doses. Evidence is moderate — not as robust as creatine.",
  },
  {
    name: "Magnesium",
    timing: "200–400mg elemental magnesium before sleep",
    evidence: "⚠️ Moderate",
    goal: "Sleep Quality · Recovery · Muscle Function",
    why: "Deficiency is common in athletes due to sweat losses. Involved in over 300 enzymatic processes including muscle contraction and protein synthesis. Sleep quality improvement is supported in deficient individuals.",
    dose: "200–400mg elemental magnesium as glycinate or malate (better absorbed than oxide). Pre-sleep timing leverages relaxation effect.",
    caution: "Magnesium oxide has poor bioavailability — avoid. Glycinate or malate forms are preferable.",
  },
];

const INSUFFICIENT_EVIDENCE: InsufficientItem[] = [
  { name: "BCAAs", reason: "Redundant if daily protein target is met. No consistent benefit over whole protein sources." },
  { name: "Fat burners / thermogenics", reason: "Most ingredients lack robust evidence. Those that work (caffeine) are already listed above." },
  { name: "Glutamine", reason: "No consistent evidence for muscle gain or fat loss in healthy, well-nourished athletes." },
  { name: "HMB", reason: "Mixed evidence. Some benefit in untrained individuals — not well supported in advanced athletes." },
  { name: "Testosterone boosters", reason: "No supplement has robust human evidence for meaningful natural testosterone elevation." },
];

// ─── PROTEIN ──────────────────────────────────────────────────────────────────

const calcProtein = (weight: string, unit: string): ProteinResult | null => {
  const kg = unit === "lbs" ? parseFloat(weight) * 0.453592 : parseFloat(weight);
  if (!kg || kg <= 0) return null;
  return { low: (kg * 1.6).toFixed(0), high: (kg * 2.2).toFixed(0), kg: kg.toFixed(1) };
};

const PROTEIN_SOURCES: ProteinSource[] = [
  { food: "Chicken breast (100g cooked)", protein: "31g" },
  { food: "Salmon (100g)", protein: "25g" },
  { food: "Eggs (1 large)", protein: "6g" },
  { food: "Greek yoghurt (200g)", protein: "20g" },
  { food: "Cottage cheese (200g)", protein: "24g" },
  { food: "Tuna (100g drained)", protein: "26g" },
  { food: "Whey protein (1 scoop ~30g)", protein: "22–25g" },
  { food: "Skyr (200g, common in Iceland)", protein: "22g" },
  { food: "Lentils cooked (200g)", protein: "18g" },
  { food: "Tofu firm (100g)", protein: "8g" },
];

const NUTRITION: NutritionItem[] = [
  { label: "Caloric Deficit", value: "~300–500 kcal/day below TDEE", note: "0.5–1% bodyweight loss per week is the evidence-backed sweet spot." },
  { label: "Protein Intake", value: "1.6–2.2g per kg bodyweight/day", note: "Upper end (2.2g/kg) recommended when training hard in a deficit." },
  { label: "Post-Workout Window", value: "Within 2 hours of training", note: "Consume 30–40g protein post-session. (Aragon & Schoenfeld, 2013)" },
  { label: "Carbohydrate Timing", value: "Around training sessions", note: "Total daily intake matters more than precise timing." },
  { label: "Fasted Training", value: "Optional — not essential", note: "Does not consistently produce greater fat loss when total daily calories are equal. (Schoenfeld et al., 2014)" },
];

// ─── TRAINING MODULES ─────────────────────────────────────────────────────────

const SCIENCE_HIERARCHY: ScienceItem[] = [
  { rank: "01", label: "Caloric Deficit + High Protein", impact: "~70–80% of fat loss outcome", note: "No training plan outperforms a poor diet. Aim for 0.5–1% bodyweight loss/week. Protein: 1.6–2.2g/kg/day." },
  { rank: "02", label: "HIIT Training", impact: "Well-supported EPOC effect", note: "HIIT produces meaningful excess post-exercise oxygen consumption. Sprint intervals and high-density circuits are evidence-backed." },
  { rank: "03", label: "Compound Strength Training", impact: "Preserves muscle = raises RMR", note: "Preserving muscle during a deficit is critical for long-term fat loss and metabolic rate." },
  { rank: "04", label: "Training Timing", impact: "Secondary — consistency beats optimisation", note: "Afternoon (2–5pm) shows marginal performance benefits. The best time to train is the time you will train consistently." },
];

const WEEKLY_SCHEDULE: ScheduleDay[] = [
  { day: "Monday", session: "HIIT Run", emoji: "🏃", note: "Fresh legs — maximum sprint output" },
  { day: "Tuesday", session: "Upper Body", emoji: "💪", note: "Legs recovered — no interference" },
  { day: "Wednesday", session: "Active Recovery", emoji: "🧘", note: "Mobility + walk — accelerates recovery" },
  { day: "Thursday", session: "Lower Body", emoji: "🦵", note: "48h rest from upper body" },
  { day: "Friday", session: "Rest", emoji: "😴", note: "Full rest — adaptation happens here" },
  { day: "Saturday", session: "Full Body Circuit", emoji: "🔥", note: "End-of-week metabolic spike" },
  { day: "Sunday", session: "Rest", emoji: "😴", note: "Full rest — prepare for next week" },
];

const SESSIONS: Record<string, SessionConfig> = {
  "HIIT Run": {
    emoji: "🏃", goal: "EPOC · Cardiovascular Fat Burn", duration: "30 min",
    optimalTime: "Afternoon (2–5pm) for max sprint output. Morning fine if more consistent.",
    scienceNote: "30s/90s sprint intervals are well-supported for EPOC. Total caloric burn matters more than fasted vs fed state.",
    format: "Sprint Intervals — 30s all-out / 90s walk", blockRest: null,
    structure: [
      { block: "Warm-Up", type: "steady", exercises: [{ name: "Easy Jog", duration: "5 min", intensity: "Zone 2", note: "Gradual HR elevation. Prepare tendons and joints." }] },
      { block: "HIIT Core", type: "hiit", exercises: [{ name: "Sprint Intervals", sets: "8 rounds", work: "30 sec", rest: "90 sec walk", intensity: "Zone 5 — all-out", note: "Do not shorten rest — incomplete recovery reduces sprint quality." }] },
      { block: "Finish", type: "steady", exercises: [{ name: "Steady Jog", duration: "5 min", intensity: "Zone 2", note: "Gradual HR reduction." }, { name: "Cooldown Walk", duration: "4 min", intensity: "Zone 1", note: "HR below 100 bpm before finishing." }] },
    ],
    progressions: ["Week 1–2: 6 × (30s / 90s)", "Week 3–4: 8 × (30s / 90s)", "Week 5–6: 10 × (30s / 90s)", "Week 7+: 10 × (40s / 80s)"],
  },
  "Upper Body": {
    emoji: "💪", goal: "Hypertrophy · Muscle Retention · HIIT Conditioning", duration: "40–45 min",
    optimalTime: "Afternoon (2–5pm). Neuromuscular function peaks — better pull-up and dip output.",
    scienceNote: "Compound upper body movements preserve muscle during caloric deficit. EDT format keeps HR elevated without sacrificing strength stimulus.",
    format: "4 Blocks × 6 min EDT — alternating push/pull", blockRest: "90 sec between blocks (75s at wk 3, 60s at wk 5)",
    structure: [
      { block: "Block 1 — Primary Pull / Push", type: "strength", exercises: [{ name: "Weighted Pull-ups", sets: "6 min block", reps: "4–6 reps/set", rest: "Alternate with B", note: "Add 5kg vest when 6+ reps feel easy. 3 sec negative." }, { name: "Chest-Lean Dips", sets: "6 min block", reps: "8–10 reps/set", rest: "Alternate with A", note: "Lean 30° to load chest. Full lockout at top." }] },
      { block: "Block 2 — Unilateral Push / Row", type: "strength", exercises: [{ name: "Archer Push-ups", sets: "6 min block", reps: "6–8 each side", rest: "Alternate with B", note: "Straight arm fully extended. 3 sec controlled descent." }, { name: "Inverted Rows", sets: "6 min block", reps: "10–12 reps/set", rest: "Alternate with A", note: "Elevate feet to increase difficulty. Pull chest to bar." }] },
      { block: "Block 3 — Overhead / Core", type: "strength", exercises: [{ name: "Handstand Push-ups", sets: "6 min block", reps: "5–7 reps/set", rest: "Alternate with B", note: "Wall-assisted. Head to floor. Progress: wall → freestanding → deficit." }, { name: "Hanging Leg Raises", sets: "6 min block", reps: "10–12 reps/set", rest: "Alternate with A", note: "No momentum. 2 sec hold at peak." }] },
      { block: "Block 4 — HIIT Finisher 🔥", type: "hiit", exercises: [{ name: "Burpee Pull-ups 🔥", sets: "6 min block", work: "Max reps continuous", rest: "Only on form failure", note: "Keep HR zone 4–5." }, { name: "Mountain Climbers 🔥", sets: "6 min block", work: "45 sec on / 15 sec off", rest: "Alternate with A", note: "Full knee drive. Shoulders over wrists. Hips level." }] },
    ],
    progressions: ["Track total reps per block — beat it each session", "Pull-up plateau: slow to 4 sec negative, or add vest", "Block rest: 90s (wk 1) → 75s (wk 3) → 60s (wk 5)"],
  },
  "Lower Body": {
    emoji: "🦵", goal: "Hypertrophy · Power · HIIT Conditioning", duration: "40–45 min",
    optimalTime: "Afternoon (2–5pm). Core temp peak benefits explosive movements most.",
    scienceNote: "Lower body compound movements engage largest muscle groups — highest calorie burn and muscle retention stimulus.",
    format: "4 Blocks × 6 min EDT — alternating strength/explosive", blockRest: "90 sec between blocks (75s at wk 3, 60s at wk 5)",
    structure: [
      { block: "Block 1 — Single Leg Strength", type: "strength", exercises: [{ name: "Pistol Squats", sets: "6 min block", reps: "4–6 each leg/set", rest: "Alternate with B", note: "Full depth. TRX-assisted if needed." }, { name: "Jump Squats 🔥", sets: "6 min block", work: "45 sec on / 15 sec off", rest: "Alternate with A", note: "Explode through heels. Soft landing." }] },
      { block: "Block 2 — Bilateral Strength / Cardio", type: "strength", exercises: [{ name: "Bulgarian Split Squats", sets: "6 min block", reps: "8–10 each leg", rest: "Alternate with B", note: "Rear foot elevated. Front shin vertical." }, { name: "High Knees 🔥", sets: "6 min block", work: "45 sec on / 15 sec off", rest: "Alternate with A", note: "Knees above hip height. Upright torso." }] },
      { block: "Block 3 — Posterior Chain / Explosive", type: "strength", exercises: [{ name: "Nordic Hamstring Curls", sets: "6 min block", reps: "4–6 reps/set", rest: "Alternate with B", note: "3–4 sec descent. Hands assist concentric." }, { name: "Burpees 🔥", sets: "6 min block", work: "30 sec on / 30 sec off", rest: "Alternate with A", note: "Full extension at top. Chest to floor." }] },
      { block: "Block 4 — Lateral + Core Finisher 🔥", type: "hiit", exercises: [{ name: "Lateral Lunges", sets: "6 min block", reps: "8 each side", rest: "Alternate with B", note: "Deep lateral load. Chest up." }, { name: "Mountain Climbers 🔥", sets: "6 min block", work: "45 sec on / 15 sec off", rest: "Alternate with A", note: "Cross-body variation. Hips level." }] },
    ],
    progressions: ["Pistol: TRX → counterbalance → full → weighted", "Nordic curl: eccentric only → partial → full rep", "Track jump squat height or burpee reps weekly"],
  },
  "Full Body Circuit": {
    emoji: "🔥", goal: "Peak Calorie Burn · Max EPOC · Full Body Stimulus", duration: "40 min",
    optimalTime: "Afternoon (2–5pm). Highest intensity session of the week.",
    scienceNote: "Circuit alternates lower/upper/core to maximise blood distribution — prevents early fatigue and maximises calorie burn per unit time.",
    format: "4 Rounds — 8 exercises, 20 sec rest between exercises, 2 min between rounds", blockRest: null,
    structure: [
      { block: "All 4 Rounds — Optimised Order", type: "circuit", exercises: [
        { name: "Burpees 🔥", work: "45 sec", rest: "20 sec", reps: "~12–15", note: "Full body. Sets the metabolic tone." },
        { name: "Pull-ups", work: "Max reps", rest: "20 sec", reps: "6–10", note: "Upper pull. Legs recover." },
        { name: "Jump Squats 🔥", work: "45 sec", rest: "20 sec", reps: "~15–20", note: "Lower explosive. HR spike." },
        { name: "Dips", work: "Max reps", rest: "20 sec", reps: "10–15", note: "Upper push. Legs recover." },
        { name: "Pistol Squats", work: "6 each leg", rest: "20 sec", reps: "6 each side", note: "Max single-leg stimulus." },
        { name: "Mountain Climbers 🔥", work: "45 sec", rest: "20 sec", reps: "~30–40", note: "Core + cardio bridge." },
        { name: "Hanging Leg Raises", work: "Max reps", rest: "20 sec", reps: "10–15", note: "Core strength. No swinging." },
        { name: "High Knees 🔥", work: "45 sec", rest: "2 min (round end)", reps: "~40–50", note: "Final HR spike. All-out." },
      ] },
    ],
    progressions: ["Round 1: controlled baseline", "Round 2: match round 1", "Round 3: push harder", "Round 4: beat round 3 on everything"],
  },
  "Active Recovery": {
    emoji: "🧘", goal: "Recovery · Mobility · Low-Intensity Fat Oxidation", duration: "20–30 min",
    optimalTime: "Any time. Morning often works well on recovery days.",
    scienceNote: "Zone 2 walking promotes fat oxidation and active recovery without training stress.",
    format: "Mobility flow + Zone 2 walk — HR stays below Zone 2", blockRest: null,
    structure: [
      { block: "Mobility Flow", type: "recovery", exercises: [
        { name: "Hip 90/90 Stretch", duration: "2 × 60 sec each side", note: "Critical for pistol squat depth." },
        { name: "Thoracic Rotation", duration: "2 × 10 reps each side", note: "Frees upper back from pulling strain." },
        { name: "Shoulder Dislocates", duration: "2 × 10 reps", note: "Band or broomstick. Straight arms." },
        { name: "Deep Squat Hold", duration: "3 × 45 sec", note: "Heels flat. Rock side to side." },
      ] },
      { block: "Zone 2 Walk", type: "recovery", exercises: [{ name: "Easy Walk", duration: "15–20 min", intensity: "Zone 1–2 conversational", note: "Low-intensity fat oxidation. Reduces DOMS." }] },
    ],
    progressions: ["Increase walk by 5 min every 2 weeks", "Track 90/90 and squat ROM improvements"],
  },
};

const INTENSITY_OPTIONS: string[] = ["😤 Destroyed me", "🔥 Very Hard", "💪 Hard", "😊 Moderate", "😴 Easy"];
const SESSION_TYPES: string[] = Object.keys(SESSIONS);

const formatDate = (iso: string): string => new Date(iso).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
const formatTime = (iso: string): string => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
const evidenceColor = (e: string): string => e.startsWith("✅") ? "#e8ff3a" : e.startsWith("⚠️") ? "#ffaa33" : "#ff6666";

// ─── APP ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [view, setView] = useState<string>("plan");
  const [sessions, setSessions] = useState<LoggedSession[]>([]);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [expandedBlock, setExpandedBlock] = useState<Record<string, boolean>>({});
  const [logForm, setLogForm] = useState<{ type: string; intensity: string; notes: string; completedExercises: string[]; duration: string }>({ type: "", intensity: "", notes: "", completedExercises: [], duration: "" });
  const [saved, setSaved] = useState<boolean>(false);
  const [expandedSession, setExpandedSession] = useState<number | null>(null);
  const [scienceOpen, setScienceOpen] = useState<boolean>(false);
  const [scheduleOpen, setScheduleOpen] = useState<boolean>(true);
  const [proteinWeight, setProteinWeight] = useState<string>("");
  const [proteinUnit, setProteinUnit] = useState<string>("kg");
  const [expandedSupp, setExpandedSupp] = useState<number | null>(null);
  const [showInsufficient, setShowInsufficient] = useState<boolean>(false);
  const [remindersEnabled, setRemindersEnabled] = useState<boolean>(false);
  const [notifPermission, setNotifPermission] = useState<string>("default");

  useEffect(() => {
    try {
      const s = localStorage.getItem("trainlog_v4");
      if (s) setSessions(JSON.parse(s) as LoggedSession[]);
      const w = localStorage.getItem("trainlog_weight");
      if (w) { const parsed = JSON.parse(w) as WeightStorage; setProteinWeight(parsed.weight); setProteinUnit(parsed.unit); }
      const r = localStorage.getItem("trainlog_reminders");
      if (r) setRemindersEnabled(JSON.parse(r) as boolean);
      if ("Notification" in window) setNotifPermission(Notification.permission);
    } catch {}
  }, []);

  // ── Reminder ticker — checks every 60s ──────────────────────────────────────
  useEffect(() => {
    if (!remindersEnabled) return;
    const check = (): void => {
      if (!("Notification" in window) || Notification.permission !== "granted") return;
      const now = new Date();
      const hour = now.getHours();
      const min = now.getMinutes();
      const scheduledHour = getScheduledHour();
      const todayKey = getTodayKey();
      const firedKey = `trainlog_fired_${todayKey}`;
      if (hour === scheduledHour && min === 0) {
        const alreadyFired = localStorage.getItem(firedKey);
        if (!alreadyFired) {
          const session = getTodaySession();
          new Notification("⚙️ TRAINLOG — Time to train", {
            body: `Today: ${session}\nGet your gear on. Let's go.`,
            icon: "https://fav.farm/🏋️",
          });
          localStorage.setItem(firedKey, "1");
        }
      }
    };
    check();
    const interval = setInterval(check, 60000);
    return () => clearInterval(interval);
  }, [remindersEnabled]);

  const requestNotifications = async (): Promise<void> => {
    if (!("Notification" in window)) return;
    const perm = await Notification.requestPermission();
    setNotifPermission(perm);
    if (perm === "granted") {
      setRemindersEnabled(true);
      try { localStorage.setItem("trainlog_reminders", "true"); } catch {}
      new Notification("⚙️ TRAINLOG reminders on!", { body: "Weekdays 8am · Weekends 10am. See you at the gym." });
    }
  };

  const toggleReminders = (): void => {
    const next = !remindersEnabled;
    setRemindersEnabled(next);
    try { localStorage.setItem("trainlog_reminders", JSON.stringify(next)); } catch {}
  };

  const persist = (updated: LoggedSession[]): void => {
    setSessions(updated);
    try { localStorage.setItem("trainlog_v4", JSON.stringify(updated)); } catch {}
  };

  const saveWeight = (w: string, u: string): void => {
    try { localStorage.setItem("trainlog_weight", JSON.stringify({ weight: w, unit: u })); } catch {}
  };

  const toggleExercise = (name: string): void => {
    setLogForm((f) => ({
      ...f,
      completedExercises: f.completedExercises.includes(name)
        ? f.completedExercises.filter((e: string) => e !== name)
        : [...f.completedExercises, name],
    }));
  };

  const toggleBlock = (k: string): void => {
    setExpandedBlock((p) => ({ ...p, [k]: p[k] === false }));
  };

  const handleLog = (): void => {
    if (!logForm.type || !logForm.intensity) return;
    persist([{ ...logForm, id: Date.now(), createdAt: new Date().toISOString() }, ...sessions]);
    setLogForm({ type: "", intensity: "", notes: "", completedExercises: [], duration: "" });
    setSaved(true); setView("history"); setTimeout(() => setSaved(false), 2500);
  };

  const protein = calcProtein(proteinWeight, proteinUnit);
  const totalMins = sessions.reduce((a: number, s: LoggedSession) => a + (parseInt(s.duration) || 0), 0);

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a", color: "#f0ede8", fontFamily: "'Courier New', monospace" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Space+Mono:wght@400;700&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:3px}::-webkit-scrollbar-thumb{background:#e8ff3a}
        .hdr{font-family:'Bebas Neue',sans-serif;letter-spacing:.04em}
        .mono{font-family:'Space Mono',monospace}
        .nav{font-family:'Space Mono',monospace;font-size:.57rem;font-weight:700;letter-spacing:.13em;text-transform:uppercase;padding:8px 12px;border:1px solid #2a2a2a;background:transparent;color:#666;cursor:pointer;transition:all .15s}
        .nav.on{background:#e8ff3a;color:#0a0a0a;border-color:#e8ff3a}
        .nav:hover:not(.on){border-color:#e8ff3a;color:#e8ff3a}
        .card{border:1px solid #1e1e1e;background:#0f0f0f;transition:border-color .15s}
        .card:hover{border-color:#2a2a2a}.card.open{border-color:#e8ff3a}
        .tbtn{font-family:'Space Mono',monospace;font-size:.61rem;font-weight:700;padding:10px 11px;border:1px solid #2a2a2a;background:#111;color:#888;cursor:pointer;transition:all .15s;text-align:left;width:100%}
        .tbtn.on{background:#1a1f00;border-color:#e8ff3a;color:#e8ff3a}
        .tbtn:hover:not(.on){border-color:#555;color:#ccc}
        .chip{font-family:'Space Mono',monospace;font-size:.55rem;padding:4px 8px;border:1px solid #222;background:#111;color:#666;cursor:pointer;transition:all .12s}
        .chip.on{background:#1a1f00;border-color:#e8ff3a;color:#e8ff3a}
        .chip:hover:not(.on){border-color:#444;color:#aaa}
        .ibtn{font-family:'Space Mono',monospace;font-size:.56rem;padding:6px 9px;border:1px solid #222;background:#111;color:#666;cursor:pointer;transition:all .12s}
        .ibtn.on{background:#1a1f00;border-color:#e8ff3a;color:#f0ede8}
        .ibtn:hover:not(.on){border-color:#444;color:#aaa}
        .inp{font-family:'Space Mono',monospace;font-size:.71rem;background:#111;border:1px solid #2a2a2a;color:#f0ede8;padding:9px 12px;width:100%;outline:none}
        .inp:focus{border-color:#e8ff3a}.inp::placeholder{color:#444}
        .sbtn{font-family:'Bebas Neue',sans-serif;font-size:1.25rem;letter-spacing:.1em;padding:13px;background:#e8ff3a;color:#0a0a0a;border:none;cursor:pointer;width:100%;transition:all .15s}
        .sbtn:hover{background:#f0ff60}.sbtn:disabled{background:#222;color:#555;cursor:not-allowed}
        .bhdr{cursor:pointer;padding:10px 12px;border-bottom:1px solid #171717;display:flex;justify-content:space-between;align-items:center;transition:background .12s}
        .bhdr:hover{background:#141414}
        .lbl{font-family:'Space Mono',monospace;font-size:.55rem;letter-spacing:.16em;text-transform:uppercase;color:#e8ff3a;margin-bottom:6px}
        .pill{display:inline-block;font-family:'Space Mono',monospace;font-size:.49rem;letter-spacing:.06em;padding:2px 6px;border:1px solid #2a2a2a;color:#555;text-transform:uppercase}
        .apill{border-color:#e8ff3a55;color:#e8ff3a88}
        .dbtn{font-family:'Space Mono',monospace;font-size:.51rem;padding:3px 6px;border:1px solid #2a2a2a;background:transparent;color:#555;cursor:pointer;transition:all .12s}
        .dbtn:hover{border-color:#ff4444;color:#ff4444}
        .bar-bg{height:3px;background:#1a1a1a}.bar{height:3px;background:#e8ff3a;transition:width .6s}
        .toast{position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#e8ff3a;color:#0a0a0a;font-family:'Space Mono',monospace;font-size:.65rem;font-weight:700;letter-spacing:.1em;padding:10px 22px;animation:up .3s ease;z-index:99}
        @keyframes up{from{opacity:0;transform:translateX(-50%) translateY(14px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}
        textarea.inp{resize:vertical;min-height:60px}
        .sec-hdr{cursor:pointer;display:flex;justify-content:space-between;align-items:center;padding:12px 13px;background:#0f0f0f;border:1px solid #1e1e1e;transition:border-color .15s}
        .sec-hdr:hover{border-color:#333}
        .sci-rank{font-family:'Bebas Neue',sans-serif;font-size:2rem;color:#e8ff3a;line-height:1;min-width:32px}
        .unit-btn{font-family:'Space Mono',monospace;font-size:.6rem;padding:9px 14px;border:1px solid #2a2a2a;background:#111;color:#666;cursor:pointer;transition:all .12s}
        .unit-btn.on{background:#1a1f00;border-color:#e8ff3a;color:#e8ff3a}
        .supp-card{border:1px solid #1e1e1e;background:#0f0f0f;overflow:hidden;transition:border-color .15s}
        .supp-card:hover{border-color:#2a2a2a}.supp-card.open{border-color:#e8ff3a}
      `}</style>

      {/* Header */}
      <div style={{ padding: "22px 16px 14px", borderBottom: "1px solid #141414" }}>
        <div className="hdr" style={{ fontSize: "clamp(2.2rem,7.5vw,4.5rem)", lineHeight: .88, color: "#f0ede8" }}>
          TRAIN<span style={{ color: "#e8ff3a" }}>LOG</span>
        </div>
        <div className="mono" style={{ fontSize: ".55rem", color: "#444", letterSpacing: ".16em", marginTop: "4px", textTransform: "uppercase" }}>
          Advanced · Muscle + Fat Loss · Evidence-Based
        </div>
        <div style={{ display: "flex", gap: "4px", marginTop: "14px", flexWrap: "wrap" }}>
          {([["plan", "Plan"], ["nutrition", "Nutrition"], ["supplements", "Supplements"], ["log", "Log"], ["history", `History (${sessions.length})`], ["stats", "Stats"], ["settings", "⚙️"]] as [string, string][]).map(([v, l]) => (
            <button key={v} className={`nav ${view === v ? "on" : ""}`} onClick={() => setView(v)}>{l}</button>
          ))}
        </div>
      </div>

      <div style={{ padding: "18px 16px", maxWidth: "700px" }}>

        {/* ── NUTRITION ── */}
        {view === "nutrition" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <div style={{ border: "1px solid #e8ff3a44", background: "#0c0f00", padding: "16px" }}>
              <div className="lbl" style={{ marginBottom: "10px" }}>⚗️ Daily Protein Target Calculator</div>
              <div className="mono" style={{ fontSize: ".57rem", color: "#777", marginBottom: "12px", lineHeight: 1.7 }}>
                Enter your bodyweight to calculate your evidence-based protein range (1.6–2.2g/kg/day).
              </div>
              <div style={{ display: "flex", gap: "8px", alignItems: "flex-end", marginBottom: "12px" }}>
                <div style={{ flex: 1 }}>
                  <div className="lbl">Bodyweight</div>
                  <input className="inp" type="number" placeholder={proteinUnit === "kg" ? "e.g. 80" : "e.g. 176"}
                    value={proteinWeight}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => { setProteinWeight(e.target.value); saveWeight(e.target.value, proteinUnit); }} />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                  <div className="lbl">Unit</div>
                  <div style={{ display: "flex", gap: "4px" }}>
                    {["kg", "lbs"].map((u: string) => (
                      <button key={u} className={`unit-btn ${proteinUnit === u ? "on" : ""}`}
                        onClick={() => { setProteinUnit(u); saveWeight(proteinWeight, u); }}>{u}</button>
                    ))}
                  </div>
                </div>
              </div>
              {protein ? (
                <div style={{ background: "#0a0a0a", border: "1px solid #2a2a2a", padding: "14px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "10px" }}>
                    <div>
                      <div className="hdr" style={{ fontSize: "2.8rem", color: "#e8ff3a", lineHeight: 1 }}>{protein.low}–{protein.high}g</div>
                      <div className="mono" style={{ fontSize: ".54rem", color: "#666", marginTop: "2px" }}>PROTEIN PER DAY · {protein.kg}kg bodyweight</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div className="mono" style={{ fontSize: ".55rem", color: "#888" }}>MINIMUM</div>
                      <div className="hdr" style={{ fontSize: "1.4rem", color: "#aaa" }}>{protein.low}g</div>
                      <div className="mono" style={{ fontSize: ".55rem", color: "#e8ff3a", marginTop: "4px" }}>OPTIMAL (deficit)</div>
                      <div className="hdr" style={{ fontSize: "1.4rem", color: "#e8ff3a" }}>{protein.high}g</div>
                    </div>
                  </div>
                  <div className="mono" style={{ fontSize: ".56rem", color: "#666", lineHeight: 1.7, borderLeft: "2px solid #e8ff3a44", paddingLeft: "9px" }}>
                    Aim for <span style={{ color: "#e8ff3a" }}>{protein.high}g</span> on training days. Spread across 3–4 meals of 30–40g each.
                  </div>
                </div>
              ) : (
                <div className="mono" style={{ fontSize: ".57rem", color: "#444" }}>Enter your bodyweight above to see your target.</div>
              )}
            </div>

            <div style={{ border: "1px solid #2a2a2a", background: "#0f0f0f", padding: "14px" }}>
              <div className="lbl" style={{ marginBottom: "8px" }}>⏱️ Post-Workout Protein Window</div>
              <div className="mono" style={{ fontSize: ".57rem", color: "#888", lineHeight: 1.7 }}>
                Consume <span style={{ color: "#e8ff3a" }}>30–40g protein within 2 hours</span> of training. (Aragon & Schoenfeld, 2013)
              </div>
            </div>

            <div>
              <div className="lbl" style={{ marginBottom: "10px" }}>High-Protein Food Sources</div>
              <div style={{ border: "1px solid #1e1e1e", background: "#0f0f0f", overflow: "hidden" }}>
                {PROTEIN_SOURCES.map((s: ProteinSource, i: number) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "9px 13px", borderBottom: i < PROTEIN_SOURCES.length - 1 ? "1px solid #161616" : "none" }}>
                    <span className="mono" style={{ fontSize: ".58rem", color: "#888" }}>{s.food}</span>
                    <span className="mono" style={{ fontSize: ".6rem", fontWeight: 700, color: "#e8ff3a" }}>{s.protein}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ border: "1px solid #2a2a2a", background: "#0f0f0f", padding: "14px" }}>
              <div className="lbl" style={{ marginBottom: "8px" }}>🎯 Caloric Deficit Guidance</div>
              {NUTRITION.map((n: NutritionItem, i: number) => (
                <div key={i} style={{ marginBottom: i < NUTRITION.length - 1 ? "10px" : 0, paddingBottom: i < NUTRITION.length - 1 ? "10px" : 0, borderBottom: i < NUTRITION.length - 1 ? "1px solid #1a1a1a" : "none" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "4px", marginBottom: "3px" }}>
                    <span className="mono" style={{ fontSize: ".57rem", color: "#666" }}>{n.label}</span>
                    <span className="mono" style={{ fontSize: ".57rem", color: "#e8ff3a" }}>{n.value}</span>
                  </div>
                  <div className="mono" style={{ fontSize: ".54rem", color: "#555", lineHeight: 1.6 }}>{n.note}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── SUPPLEMENTS ── */}
        {view === "supplements" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <div className="mono" style={{ fontSize: ".56rem", color: "#555", marginBottom: "4px", lineHeight: 1.7 }}>
              Only supplements with consistent, replicated human trial evidence. <span style={{ color: "#e8ff3a" }}>✅ Strong</span> · <span style={{ color: "#ffaa33" }}>⚠️ Moderate</span>
            </div>
            {SUPPLEMENTS.map((s: Supplement, i: number) => {
              const isOpen = expandedSupp === i;
              return (
                <div key={i} className={`supp-card ${isOpen ? "open" : ""}`}>
                  <div onClick={() => setExpandedSupp(isOpen ? null : i)}
                    style={{ padding: "13px", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                        <div className="mono" style={{ fontSize: ".7rem", fontWeight: 700, color: "#f0ede8" }}>{s.name}</div>
                        <span style={{ fontFamily: "'Space Mono',monospace", fontSize: ".5rem", padding: "2px 7px", border: `1px solid ${evidenceColor(s.evidence)}44`, color: evidenceColor(s.evidence), textTransform: "uppercase" }}>{s.evidence}</span>
                      </div>
                      <div className="mono" style={{ fontSize: ".54rem", color: "#666", marginTop: "3px" }}>{s.goal}</div>
                      <div className="mono" style={{ fontSize: ".54rem", color: "#888", marginTop: "4px" }}>{s.timing}</div>
                    </div>
                    <span className="mono" style={{ fontSize: ".64rem", color: isOpen ? "#e8ff3a" : "#333", marginLeft: "10px" }}>{isOpen ? "▲" : "▼"}</span>
                  </div>
                  {isOpen && (
                    <div style={{ borderTop: "1px solid #181818", padding: "13px", display: "flex", flexDirection: "column", gap: "10px" }}>
                      <div><div className="lbl" style={{ marginBottom: "5px" }}>Why it works</div><div className="mono" style={{ fontSize: ".56rem", color: "#888", lineHeight: 1.7 }}>{s.why}</div></div>
                      <div><div className="lbl" style={{ marginBottom: "5px" }}>Dosage</div><div className="mono" style={{ fontSize: ".56rem", color: "#e8ff3a", lineHeight: 1.7 }}>{s.dose}</div></div>
                      <div style={{ borderLeft: "2px solid #ff883344", paddingLeft: "9px" }}>
                        <div className="mono" style={{ fontSize: ".54rem", color: "#ff8833", marginBottom: "3px", letterSpacing: ".1em", textTransform: "uppercase" }}>Note</div>
                        <div className="mono" style={{ fontSize: ".55rem", color: "#777", lineHeight: 1.7 }}>{s.caution}</div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            <div>
              <div className="sec-hdr" onClick={() => setShowInsufficient((o: boolean) => !o)}>
                <span className="mono" style={{ fontSize: ".58rem", fontWeight: 700, color: "#555", letterSpacing: ".1em" }}>❌ INSUFFICIENT EVIDENCE — SKIP</span>
                <span className="mono" style={{ fontSize: ".58rem", color: "#444" }}>{showInsufficient ? "▲" : "▼"}</span>
              </div>
              {showInsufficient && (
                <div style={{ border: "1px solid #1e1e1e", borderTop: "none", background: "#0c0c0c", padding: "13px", display: "flex", flexDirection: "column", gap: "9px" }}>
                  {INSUFFICIENT_EVIDENCE.map((s: InsufficientItem, i: number) => (
                    <div key={i} style={{ paddingBottom: i < INSUFFICIENT_EVIDENCE.length - 1 ? "9px" : 0, borderBottom: i < INSUFFICIENT_EVIDENCE.length - 1 ? "1px solid #161616" : "none" }}>
                      <div className="mono" style={{ fontSize: ".62rem", fontWeight: 700, color: "#555", marginBottom: "3px" }}>{s.name}</div>
                      <div className="mono" style={{ fontSize: ".54rem", color: "#444", lineHeight: 1.6 }}>{s.reason}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── PLAN ── */}
        {view === "plan" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "7px" }}>
            {protein && (
              <div style={{ background: "#1a1f00", border: "1px solid #e8ff3a44", padding: "11px 13px", marginBottom: "4px" }}>
                <div className="mono" style={{ fontSize: ".57rem", color: "#e8ff3a" }}>
                  🎯 DAILY PROTEIN TARGET: <span style={{ fontSize: ".7rem", fontWeight: 700 }}>{protein.low}–{protein.high}g</span>
                  <span style={{ color: "#666", marginLeft: "8px" }}>({protein.kg}kg bodyweight)</span>
                </div>
              </div>
            )}
            {!protein && (
              <div onClick={() => setView("nutrition")} style={{ background: "#111", border: "1px dashed #333", padding: "11px 13px", cursor: "pointer", marginBottom: "4px" }}>
                <div className="mono" style={{ fontSize: ".57rem", color: "#555" }}>→ Set your bodyweight in Nutrition tab to see your protein target here</div>
              </div>
            )}
            <div>
              <div className="sec-hdr" onClick={() => setScienceOpen((o: boolean) => !o)}>
                <span className="mono" style={{ fontSize: ".58rem", fontWeight: 700, color: "#e8ff3a", letterSpacing: ".11em" }}>⚗️ FAT LOSS PRIORITY HIERARCHY</span>
                <span className="mono" style={{ fontSize: ".58rem", color: "#444" }}>{scienceOpen ? "▲" : "▼"}</span>
              </div>
              {scienceOpen && (
                <div style={{ border: "1px solid #1e1e1e", borderTop: "none", background: "#0c0c0c", padding: "13px" }}>
                  {SCIENCE_HIERARCHY.map((s: ScienceItem, i: number) => (
                    <div key={i} style={{ display: "flex", gap: "13px", marginBottom: i < SCIENCE_HIERARCHY.length - 1 ? "13px" : 0, paddingBottom: i < SCIENCE_HIERARCHY.length - 1 ? "13px" : 0, borderBottom: i < SCIENCE_HIERARCHY.length - 1 ? "1px solid #181818" : "none" }}>
                      <div className="sci-rank">{s.rank}</div>
                      <div>
                        <div className="mono" style={{ fontSize: ".63rem", fontWeight: 700, color: "#f0ede8", marginBottom: "2px" }}>{s.label}</div>
                        <div className="mono" style={{ fontSize: ".54rem", color: "#e8ff3a", marginBottom: "3px" }}>{s.impact}</div>
                        <div className="mono" style={{ fontSize: ".54rem", color: "#666", lineHeight: 1.7 }}>{s.note}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div>
              <div className="sec-hdr" onClick={() => setScheduleOpen((o: boolean) => !o)}>
                <span className="mono" style={{ fontSize: ".58rem", fontWeight: 700, color: "#e8ff3a", letterSpacing: ".11em" }}>🗓️ WEEKLY SCHEDULE</span>
                <span className="mono" style={{ fontSize: ".58rem", color: "#444" }}>{scheduleOpen ? "▲" : "▼"}</span>
              </div>
              {scheduleOpen && (
                <div style={{ border: "1px solid #1e1e1e", borderTop: "none", background: "#0c0c0c" }}>
                  {WEEKLY_SCHEDULE.map((d: ScheduleDay, i: number) => (
                    <div key={i} style={{ display: "flex", gap: "11px", padding: "9px 13px", borderBottom: i < WEEKLY_SCHEDULE.length - 1 ? "1px solid #161616" : "none" }}>
                      <div className="mono" style={{ fontSize: ".56rem", color: "#555", minWidth: "65px", paddingTop: "1px" }}>{d.day.toUpperCase()}</div>
                      <div>
                        <div className="mono" style={{ fontSize: ".61rem", fontWeight: 700, color: d.session === "Rest" ? "#444" : "#f0ede8" }}>{d.emoji} {d.session}</div>
                        <div className="mono" style={{ fontSize: ".52rem", color: "#555", marginTop: "1px" }}>{d.note}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="lbl" style={{ marginTop: "6px" }}>Session Detail</div>
            {SESSION_TYPES.map((type: string) => {
              const s: SessionConfig = SESSIONS[type];
              const isOpen = selectedType === type;
              return (
                <div key={type} className={`card ${isOpen ? "open" : ""}`} style={{ overflow: "hidden" }}>
                  <div onClick={() => setSelectedType(isOpen ? null : type)}
                    style={{ padding: "13px", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <div className="hdr" style={{ fontSize: "1.4rem", color: "#f0ede8" }}>{s.emoji} {type}</div>
                      <div className="mono" style={{ fontSize: ".55rem", color: "#666", marginTop: "2px" }}>{s.goal}</div>
                      <div style={{ display: "flex", gap: "4px", marginTop: "5px", flexWrap: "wrap" }}>
                        <span className="pill">{s.duration}</span>
                        <span className="pill apill">{s.optimalTime.split("(")[0].trim()}</span>
                      </div>
                    </div>
                    <span className="mono" style={{ fontSize: ".64rem", color: isOpen ? "#e8ff3a" : "#333", marginTop: "2px" }}>{isOpen ? "▲" : "▼"}</span>
                  </div>
                  {isOpen && (
                    <div style={{ borderTop: "1px solid #1a1a1a" }}>
                      <div style={{ padding: "8px 13px", background: "#0d0d0d", borderBottom: "1px solid #161616" }}>
                        <div className="mono" style={{ fontSize: ".55rem", color: "#888", lineHeight: 1.6 }}><span style={{ color: "#e8ff3a" }}>FORMAT: </span>{s.format}</div>
                        {s.blockRest && <div className="mono" style={{ fontSize: ".55rem", color: "#888", marginTop: "2px" }}><span style={{ color: "#e8ff3a" }}>REST: </span>{s.blockRest}</div>}
                        <div className="mono" style={{ fontSize: ".53rem", color: "#666", marginTop: "4px", lineHeight: 1.6, borderLeft: "2px solid #e8ff3a33", paddingLeft: "8px" }}>
                          <span style={{ color: "#e8ff3a88" }}>⚗️ </span>{s.scienceNote}
                        </div>
                      </div>
                      {s.structure.map((block: Block, bi: number) => {
                        const key = `${type}-${bi}`;
                        const open = expandedBlock[key] !== true;
                        return (
                          <div key={bi} style={{ borderBottom: "1px solid #111" }}>
                            <div className="bhdr" onClick={() => toggleBlock(key)}>
                              <span className="mono" style={{ fontSize: ".6rem", fontWeight: 700, color: block.type === "hiit" || block.type === "circuit" ? "#e8ff3a" : "#ccc", letterSpacing: ".06em" }}>{block.block}</span>
                              <span className="mono" style={{ fontSize: ".57rem", color: "#444" }}>{open ? "−" : "+"}</span>
                            </div>
                            {open && (
                              <div style={{ padding: "0 11px 11px" }}>
                                {block.exercises.map((ex: Exercise, ei: number) => (
                                  <div key={ei} style={{ marginTop: "8px", padding: "9px", background: "#0d0d0d", border: "1px solid #181818" }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "4px" }}>
                                      <span className="mono" style={{ fontSize: ".68rem", fontWeight: 700, color: ex.name.includes("🔥") ? "#e8ff3a" : "#f0ede8" }}>{ex.name}</span>
                                      <div style={{ display: "flex", gap: "3px", flexWrap: "wrap" }}>
                                        {ex.sets && <span className="pill">{ex.sets}</span>}
                                        {ex.reps && <span className="pill apill">{ex.reps}</span>}
                                        {ex.work && <span className="pill apill">{ex.work}</span>}
                                        {ex.rest && <span className="pill">{ex.rest}</span>}
                                        {ex.duration && <span className="pill apill">{ex.duration}</span>}
                                        {ex.intensity && <span className="pill">{ex.intensity}</span>}
                                      </div>
                                    </div>
                                    {ex.note && <div className="mono" style={{ fontSize: ".53rem", color: "#666", marginTop: "5px", lineHeight: 1.7, borderLeft: "2px solid #252525", paddingLeft: "7px" }}>{ex.note}</div>}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                      <div style={{ padding: "11px 13px", background: "#0c0c0c" }}>
                        <div className="lbl" style={{ marginBottom: "7px" }}>Progression Path</div>
                        {s.progressions.map((p: string, i: number) => (
                          <div key={i} className="mono" style={{ fontSize: ".54rem", color: "#777", marginBottom: "4px", paddingLeft: "7px", borderLeft: "2px solid #e8ff3a33", lineHeight: 1.6 }}>{p}</div>
                        ))}
                      </div>
                      <div style={{ padding: "11px 13px" }}>
                        <button className="sbtn" style={{ fontSize: ".88rem", padding: "10px" }}
                          onClick={() => { setLogForm((f) => ({ ...f, type })); setView("log"); }}>
                          Log This Session →
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* ── LOG ── */}
        {view === "log" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "19px" }}>
            {protein && (
              <div style={{ background: "#1a1f00", border: "1px solid #e8ff3a33", padding: "10px 12px" }}>
                <div className="mono" style={{ fontSize: ".56rem", color: "#e8ff3a" }}>
                  🎯 Today's protein target: <strong>{protein.low}–{protein.high}g</strong>
                  <span style={{ color: "#666", marginLeft: "6px" }}>· Post-workout: 30–40g within 2 hours</span>
                </div>
              </div>
            )}
            <div>
              <div className="lbl">01 — Session Type</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "5px" }}>
                {SESSION_TYPES.map((t: string) => (
                  <button key={t} className={`tbtn ${logForm.type === t ? "on" : ""}`}
                    onClick={() => setLogForm((f) => ({ ...f, type: t, completedExercises: [] }))}>
                    {SESSIONS[t].emoji} {t}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="lbl">02 — Duration (min)</div>
              <input className="inp" type="number" placeholder="e.g. 42" value={logForm.duration}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLogForm((f) => ({ ...f, duration: e.target.value }))} />
            </div>
            {logForm.type && (
              <div>
                <div className="lbl">03 — Exercises Completed</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "5px" }}>
                  {SESSIONS[logForm.type].structure.flatMap((b: Block) => b.exercises).map((ex: Exercise) => (
                    <button key={ex.name} className={`chip ${logForm.completedExercises.includes(ex.name) ? "on" : ""}`}
                      onClick={() => toggleExercise(ex.name)}>
                      {logForm.completedExercises.includes(ex.name) ? "✓ " : ""}{ex.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div>
              <div className="lbl">04 — Intensity</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "5px" }}>
                {INTENSITY_OPTIONS.map((i: string) => (
                  <button key={i} className={`ibtn ${logForm.intensity === i ? "on" : ""}`}
                    onClick={() => setLogForm((f) => ({ ...f, intensity: i }))}>{i}</button>
                ))}
              </div>
            </div>
            <div>
              <div className="lbl">05 — Notes</div>
              <textarea className="inp" placeholder="PRs, how you felt, what to improve..."
                value={logForm.notes} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setLogForm((f) => ({ ...f, notes: e.target.value }))} />
            </div>
            <button className="sbtn" onClick={handleLog} disabled={!logForm.type || !logForm.intensity}>Save Session →</button>
          </div>
        )}

        {/* ── HISTORY ── */}
        {view === "history" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            {sessions.length === 0 && <div className="mono" style={{ fontSize: ".67rem", color: "#444", padding: "34px 0" }}>No sessions yet — go crush one.</div>}
            {sessions.map((s: LoggedSession) => (
              <div key={s.id} className={`card ${expandedSession === s.id ? "open" : ""}`}
                style={{ padding: "12px", cursor: "pointer" }}
                onClick={() => setExpandedSession(expandedSession === s.id ? null : s.id)}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <div className="hdr" style={{ fontSize: "1.15rem" }}>{SESSIONS[s.type]?.emoji} {s.type}</div>
                    <div className="mono" style={{ fontSize: ".52rem", color: "#555", marginTop: "2px", letterSpacing: ".07em" }}>
                      {formatDate(s.createdAt)} · {formatTime(s.createdAt)}{s.duration ? ` · ${s.duration}MIN` : ""}
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <span className="mono" style={{ fontSize: ".58rem", color: "#e8ff3a" }}>{s.intensity?.split(" ")[0]}</span>
                    <button className="dbtn" onClick={(e: React.MouseEvent) => { e.stopPropagation(); persist(sessions.filter((x: LoggedSession) => x.id !== s.id)); if (expandedSession === s.id) setExpandedSession(null); }}>DEL</button>
                  </div>
                </div>
                {expandedSession === s.id && (
                  <div style={{ marginTop: "10px", borderTop: "1px solid #1a1a1a", paddingTop: "10px" }}>
                    {s.completedExercises?.length > 0 && (
                      <div style={{ marginBottom: "8px" }}>
                        <div className="lbl">Completed</div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                          {s.completedExercises.map((ex: string) => (
                            <span key={ex} style={{ fontFamily: "'Space Mono',monospace", fontSize: ".52rem", padding: "2px 6px", border: "1px solid #2a2a2a", color: "#777" }}>{ex}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="mono" style={{ fontSize: ".55rem", color: "#666" }}>INTENSITY: <span style={{ color: "#f0ede8" }}>{s.intensity}</span></div>
                    {s.notes && <div className="mono" style={{ fontSize: ".55rem", color: "#777", marginTop: "7px", lineHeight: 1.7, borderLeft: "2px solid #e8ff3a", paddingLeft: "9px" }}>{s.notes}</div>}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ── STATS ── */}
        {view === "stats" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "6px" }}>
              {([["Sessions", sessions.length], ["Total Min", totalMins], ["Avg Min", sessions.length ? Math.round(totalMins / sessions.length) : 0]] as [string, number][]).map(([l, v]) => (
                <div key={l} style={{ border: "1px solid #1e1e1e", background: "#0f0f0f", padding: "12px" }}>
                  <div className="hdr" style={{ fontSize: "2.2rem", color: "#e8ff3a" }}>{v}</div>
                  <div className="mono" style={{ fontSize: ".5rem", letterSpacing: ".12em", color: "#555", marginTop: "1px" }}>{l}</div>
                </div>
              ))}
            </div>
            {protein && (
              <div style={{ border: "1px solid #1e1e1e", background: "#0f0f0f", padding: "12px" }}>
                <div className="lbl" style={{ marginBottom: "6px" }}>Daily Protein Target</div>
                <div className="hdr" style={{ fontSize: "2rem", color: "#e8ff3a" }}>{protein.low}–{protein.high}g</div>
                <div className="mono" style={{ fontSize: ".52rem", color: "#666", marginTop: "2px" }}>Based on {protein.kg}kg · 1.6–2.2g/kg/day</div>
              </div>
            )}
            <div>
              <div className="lbl" style={{ marginBottom: "10px" }}>By Session Type</div>
              {SESSION_TYPES.map((t: string) => {
                const count = sessions.filter((s: LoggedSession) => s.type === t).length;
                const pct = sessions.length ? (count / sessions.length) * 100 : 0;
                return (
                  <div key={t} style={{ marginBottom: "9px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "3px" }}>
                      <span className="mono" style={{ fontSize: ".55rem", color: "#888" }}>{SESSIONS[t].emoji} {t}</span>
                      <span className="mono" style={{ fontSize: ".55rem", color: "#e8ff3a" }}>{count}</span>
                    </div>
                    <div className="bar-bg"><div className="bar" style={{ width: `${pct}%` }} /></div>
                  </div>
                );
              })}
            </div>
            {sessions.length > 0 && (
              <div>
                <div className="lbl" style={{ marginBottom: "7px" }}>Recent Sessions</div>
                {sessions.slice(0, 6).map((s: LoggedSession) => (
                  <div key={s.id} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: "1px solid #131313" }}>
                    <span className="mono" style={{ fontSize: ".55rem", color: "#888" }}>{SESSIONS[s.type]?.emoji} {s.type}</span>
                    <span className="mono" style={{ fontSize: ".52rem", color: "#555" }}>{formatDate(s.createdAt)}{s.duration ? ` · ${s.duration}m` : ""}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── SETTINGS ── */}
        {view === "settings" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>

            {/* Gear reminders */}
            <div style={{ border: "1px solid #1e1e1e", background: "#0f0f0f", padding: "16px" }}>
              <div className="lbl" style={{ marginBottom: "10px" }}>⚙️ Gear Reminders</div>
              <div className="mono" style={{ fontSize: ".57rem", color: "#888", lineHeight: 1.7, marginBottom: "14px" }}>
                Get a notification reminding you to train:<br />
                <span style={{ color: "#e8ff3a" }}>Weekdays — 8:00am</span> &nbsp;·&nbsp; <span style={{ color: "#e8ff3a" }}>Weekends — 10:00am</span><br />
                Each reminder includes today's session from your training plan.
              </div>

              {/* Permission not granted yet */}
              {notifPermission !== "granted" && (
                <div style={{ marginBottom: "12px" }}>
                  {notifPermission === "denied" ? (
                    <div style={{ background: "#1a0a0a", border: "1px solid #ff444444", padding: "12px" }}>
                      <div className="mono" style={{ fontSize: ".57rem", color: "#ff6666", lineHeight: 1.7 }}>
                        ⚠️ Notifications are blocked in your browser settings.<br />
                        To enable: go to your browser settings → Notifications → allow this site.
                      </div>
                    </div>
                  ) : (
                    <button className="sbtn" onClick={requestNotifications}>
                      Enable Reminders →
                    </button>
                  )}
                </div>
              )}

              {/* Permission granted — toggle */}
              {notifPermission === "granted" && (
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px", background: remindersEnabled ? "#1a1f00" : "#111", border: `1px solid ${remindersEnabled ? "#e8ff3a44" : "#2a2a2a"}`, marginBottom: "10px" }}>
                    <div>
                      <div className="mono" style={{ fontSize: ".62rem", fontWeight: 700, color: remindersEnabled ? "#e8ff3a" : "#666" }}>
                        {remindersEnabled ? "✓ Reminders ON" : "Reminders OFF"}
                      </div>
                      <div className="mono" style={{ fontSize: ".54rem", color: "#555", marginTop: "2px" }}>
                        {remindersEnabled ? "Weekdays 8am · Weekends 10am" : "Tap to activate"}
                      </div>
                    </div>
                    <button
                      onClick={toggleReminders}
                      style={{ fontFamily: "'Space Mono',monospace", fontSize: ".6rem", fontWeight: 700, padding: "8px 14px", border: `1px solid ${remindersEnabled ? "#ff4444" : "#e8ff3a"}`, background: "transparent", color: remindersEnabled ? "#ff4444" : "#e8ff3a", cursor: "pointer" }}>
                      {remindersEnabled ? "Turn Off" : "Turn On"}
                    </button>
                  </div>
                  <div className="mono" style={{ fontSize: ".54rem", color: "#555", lineHeight: 1.7 }}>
                    Note: reminders fire when the app is open or running in the background as a PWA. For most reliable delivery, add the app to your home screen.
                  </div>
                </div>
              )}
            </div>

            {/* Today's session preview */}
            <div style={{ border: "1px solid #1e1e1e", background: "#0f0f0f", padding: "14px" }}>
              <div className="lbl" style={{ marginBottom: "8px" }}>Today's Session</div>
              <div className="hdr" style={{ fontSize: "1.6rem", color: "#e8ff3a" }}>{getTodaySession()}</div>
              <div className="mono" style={{ fontSize: ".55rem", color: "#555", marginTop: "4px" }}>
                Reminder fires at <span style={{ color: "#f0ede8" }}>{getScheduledHour()}:00am</span> today
              </div>
            </div>

            {/* Schedule summary */}
            <div style={{ border: "1px solid #1e1e1e", background: "#0f0f0f", padding: "14px" }}>
              <div className="lbl" style={{ marginBottom: "10px" }}>Reminder Schedule</div>
              {[
                { day: "Mon", time: "8:00am", session: "🏃 HIIT Run" },
                { day: "Tue", time: "8:00am", session: "💪 Upper Body" },
                { day: "Wed", time: "8:00am", session: "🧘 Active Recovery" },
                { day: "Thu", time: "8:00am", session: "🦵 Lower Body" },
                { day: "Fri", time: "8:00am", session: "😴 Rest day" },
                { day: "Sat", time: "10:00am", session: "🔥 Full Body Circuit" },
                { day: "Sun", time: "10:00am", session: "😴 Rest day" },
              ].map((r, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: i < 6 ? "1px solid #161616" : "none" }}>
                  <div style={{ display: "flex", gap: "12px" }}>
                    <span className="mono" style={{ fontSize: ".57rem", color: "#555", minWidth: "28px" }}>{r.day}</span>
                    <span className="mono" style={{ fontSize: ".57rem", color: "#888" }}>{r.session}</span>
                  </div>
                  <span className="mono" style={{ fontSize: ".57rem", color: "#e8ff3a" }}>{r.time}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      {saved && <div className="toast">✓ SESSION SAVED</div>}
    </div>
  );
}
