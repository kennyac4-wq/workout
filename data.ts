export type WorkoutType = "arms" | "abs";

export type Exercise = {
  id: string;
  name: string;
  prescription: string;
  steps: string[];
  tip?: string;
  timerSeconds?: number;
  addOn?: boolean;
};

export const armExercises: Exercise[] = [
  {
    id: "push-ups",
    name: "Push-ups",
    prescription: "3 sets x 5 reps",
    steps: ["Hands under shoulders", "Keep your body in a straight line", "Lower your chest toward the ground", "Push back up"],
    tip: "Keep your core tight and don't let your hips sag.",
  },
  {
    id: "chair-dips",
    name: "Chair dips",
    prescription: "3 sets x 8 reps",
    steps: ["Place hands on a sturdy chair", "Lower your body down", "Push back up"],
    tip: "Elbows go backward, not sideways. Ask an adult to check the chair first.",
  },
  {
    id: "bottle-curls",
    name: "Water bottle curls",
    prescription: "3 sets x 12 each arm",
    steps: ["Hold a water bottle in each hand", "Curl bottles up to your shoulders", "Lower them slowly"],
    tip: "Keep your elbows close and don't swing your body.",
  },
  {
    id: "shoulder-taps",
    name: "Plank shoulder taps",
    prescription: "3 sets x 10 each side",
    steps: ["Hold a strong plank position", "Tap your opposite shoulder", "Switch sides with control"],
    tip: "Keep your hips as still as possible.",
  },
  {
    id: "wall-chest-passes",
    name: "Wall chest passes",
    prescription: "3 sets x 20 reps",
    steps: ["Face a clear, sturdy wall", "Throw the ball hard from your chest", "Catch it and repeat"],
    tip: "Step toward your target and snap your wrists.",
    addOn: true,
  },
  {
    id: "overhead-passes",
    name: "Overhead wall passes",
    prescription: "2 sets x 15 reps",
    steps: ["Hold the ball above your head", "Throw toward a safe wall target", "Catch with both hands"],
    tip: "Use a clear space and keep passes controlled.",
    addOn: true,
  },
  {
    id: "form-shots",
    name: "Form shots",
    prescription: "2 sets x 15 reps",
    steps: ["Stand close to the hoop", "Set your elbow under the ball", "Finish with fingers pointing down"],
    tip: "Focus on smooth form, not power.",
    addOn: true,
  },
  {
    id: "towel-presses",
    name: "Resistance towel presses",
    prescription: "2 sets x 10 reps",
    steps: ["Hold a towel with both hands", "Create light resistance", "Press forward like a strong pass"],
    tip: "Use steady pressure. Stop if anything hurts.",
    addOn: true,
  },
];

export const absExercises: Exercise[] = [
  {
    id: "plank",
    name: "Plank",
    prescription: "2 sets x 30 seconds",
    steps: ["Place your forearms on the floor", "Make a straight line from head to heels"],
    tip: "Tighten your stomach and breathe normally.",
    timerSeconds: 30,
  },
  {
    id: "bicycle-crunches",
    name: "Bicycle crunches",
    prescription: "2 sets x 20 total",
    steps: ["Lie on your back", "Bring one elbow toward the opposite knee", "Switch sides"],
    tip: "Go slow and controlled.",
  },
  {
    id: "leg-raises",
    name: "Leg raises",
    prescription: "2 sets x 10 reps",
    steps: ["Lie flat with straight legs", "Raise your legs up", "Lower them slowly"],
    tip: "Keep your lower back down. Stop before it arches.",
  },
  {
    id: "dead-bugs",
    name: "Dead bugs",
    prescription: "2 sets x 10 each side",
    steps: ["Lie on your back with arms up", "Lower the opposite arm and leg", "Return and switch sides"],
    tip: "Keep your back flat on the floor.",
  },
  {
    id: "mountain-climbers",
    name: "Mountain climbers",
    prescription: "2 sets x 20 total",
    steps: ["Start in a plank", "Drive one knee toward your chest", "Switch legs"],
    tip: "Keep your shoulders steady over your hands.",
  },
  {
    id: "russian-twists",
    name: "Russian twists",
    prescription: "2 sets x 20 total",
    steps: ["Sit tall with knees bent", "Lean back slightly", "Rotate from side to side"],
    tip: "Move from your core instead of swinging your arms.",
    addOn: true,
  },
  {
    id: "side-plank",
    name: "Side plank",
    prescription: "2 sets x 20-30 sec each side",
    steps: ["Place one forearm down", "Stack or stagger your feet", "Lift your hips and hold"],
    tip: "Use your bottom knee for an easier version.",
    timerSeconds: 25,
    addOn: true,
  },
];

export const meals = [
  {
    title: "Breakfast",
    subtitle: "Start fueled",
    items: ["Chobani yogurt drink or protein yogurt", "Milk + banana", "Peanut butter toast", "Granola bar + fruit"],
  },
  {
    title: "School snacks",
    subtitle: "Easy to pack",
    items: ["Cheese sticks", "Trail mix or nuts", "Apple, banana, or grapes", "Yogurt cups", "Vegetarian protein drinks"],
  },
  {
    title: "Lunch",
    subtitle: "Simple and filling",
    items: ["Peanut butter sandwich", "Cheese wrap", "Yogurt + granola combo", "Simple veggie sandwich"],
  },
  {
    title: "Post-workout",
    subtitle: "Recover and recharge",
    items: ["Chocolate milk", "Yogurt shake (Chobani style)", "Banana + milk", "Protein yogurt drink"],
  },
  {
    title: "Dinner",
    subtitle: "Build a balanced plate",
    items: ["Rice + beans", "Simple paneer or tofu meal", "Pasta with cheese", "Lentils with rice or bread"],
  },
];
