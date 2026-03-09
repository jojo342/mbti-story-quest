// SECTION: Scenario & MBTI Logic

// MBTI axes: EI, SN, TF, JP
// Each choice nudges one or more axes. We'll store scores from -X to +X, where
// negative leans to the first letter, positive to the second.

const TOTAL_QUESTIONS = 18;

const state = {
  currentIndex: 0,
  scores: {
    EI: 0,
    SN: 0,
    TF: 0,
    JP: 0,
  },
  finished: false,
};

// SECTION: Scenario data
// Each scenario defines text, context tags, and choices. Each choice applies
// numeric deltas to one or more MBTI axes.

const scenarios = [
  {
    id: 1,
    context: ["Work", "New team"],
    title: "First day with a new project team",
    body:
      "It's your first meeting with a new cross‑functional team. The leader invites people to introduce themselves and share how they like to work.",
    choices: [
      {
        id: "a",
        label: "You jump in early and break the ice",
        description:
          "You share a quick intro, maybe a small joke, and ask others a question to get people talking.",
        impact: { EI: -1 }, // E
      },
      {
        id: "b",
        label: "You wait until later in the round",
        description:
          "You listen first, then share a thoughtful intro once you have a feel for the room.",
        impact: { EI: 1 }, // I
      },
    ],
  },
  {
    id: 2,
    context: ["Weekend", "Plans"],
    title: "A free Saturday appears",
    body:
      "Your plans for Saturday are suddenly cancelled. The day is completely open, with no obligations.",
    choices: [
      {
        id: "a",
        label: "Message friends to see who's free",
        description:
          "You'd love to turn it into a shared experience—coffee, a walk, something together.",
        impact: { EI: -1 },
      },
      {
        id: "b",
        label: "Guard the quiet time for yourself",
        description:
          "You feel a small relief and start picturing a solo day to recharge.",
        impact: { EI: 1 },
      },
    ],
  },
  {
    id: 3,
    context: ["Learning", "Details vs patterns"],
    title: "Starting a new skill",
    body:
      "You're learning something new and open a beginner's guide.",
    choices: [
      {
        id: "a",
        label: "You look for concrete steps and examples",
        description:
          "You want clear instructions, real‑world examples, and practical advice first.",
        impact: { SN: -1 }, // S
      },
      {
        id: "b",
        label: "You skim to understand the big picture",
        description:
          "You want to know the underlying ideas and where this skill might take you.",
        impact: { SN: 1 }, // N
      },
    ],
  },
  {
    id: 4,
    context: ["Conversation", "Past vs future"],
    title: "Catching up with a friend",
    body:
      "You're catching up with a friend you haven't seen in a while.",
    choices: [
      {
        id: "a",
        label: "You share specific things you've been doing",
        description:
          "What shows you've watched, places you've been, tasks you've finished.",
        impact: { SN: -1 },
      },
      {
        id: "b",
        label: "You talk about ideas and possibilities",
        description:
          "What you've been dreaming about, insights you've had, where you might head next.",
        impact: { SN: 1 },
      },
    ],
  },
  {
    id: 5,
    context: ["Decision", "Conflict"],
    title: "A teammate misses a deadline",
    body:
      "A teammate misses an important deadline, and the whole group is affected.",
    choices: [
      {
        id: "a",
        label: "You focus on the impact and next steps",
        description:
          "You think about how to prevent it next time and what process needs to change.",
        impact: { TF: -1 }, // T
      },
      {
        id: "b",
        label: "You focus on how they must be feeling",
        description:
          "You wonder what might be going on for them and how to support them while still addressing it.",
        impact: { TF: 1 }, // F
      },
    ],
  },
  {
    id: 6,
    context: ["Decision", "Values"],
    title: "Choosing between two job offers",
    body:
      "You have two similar job offers, both with pros and cons.",
    choices: [
      {
        id: "a",
        label: "You list pros and cons on paper",
        description:
          "You compare salary, growth, and stability to see which outcome makes more objective sense.",
        impact: { TF: -1 },
      },
      {
        id: "b",
        label: "You check how each one feels in your gut",
        description:
          "You picture yourself in each role and notice which one feels more aligned with your values.",
        impact: { TF: 1 },
      },
    ],
  },
  {
    id: 7,
    context: ["Planning", "Structure"],
    title: "Planning a group trip",
    body:
      "Your friends want to take a weekend trip together.",
    choices: [
      {
        id: "a",
        label: "You draft a rough schedule in advance",
        description:
          "You like booking things early and knowing where you'll be and when.",
        impact: { JP: -1 }, // J
      },
      {
        id: "b",
        label: "You prefer to keep it loose",
        description:
          "You'd rather decide on the spot and leave room for surprises.",
        impact: { JP: 1 }, // P
      },
    ],
  },
  {
    id: 8,
    context: ["Environment", "Flexibility"],
    title: "Your ideal workday",
    body:
      "Imagine your ideal workday with no constraints.",
    choices: [
      {
        id: "a",
        label: "Structured blocks and a clear to‑do list",
        description:
          "You like knowing exactly what you're doing and checking things off one by one.",
        impact: { JP: -1 },
      },
      {
        id: "b",
        label: "Plenty of room to follow your energy",
        description:
          "You like a few anchors, but want freedom to shift tasks as inspiration hits.",
        impact: { JP: 1 },
      },
    ],
  },
  // A second round that blends axes for more nuance
  {
    id: 9,
    context: ["Social", "Energy"],
    title: "Arriving at a gathering",
    body:
      "You arrive at a gathering where you only know a few people.",
    choices: [
      {
        id: "a",
        label: "You scan for familiar faces and jump in",
        description:
          "You start chatting and let conversations pull you around the room.",
        impact: { EI: -1 },
      },
      {
        id: "b",
        label: "You take a moment at the edges",
        description:
          "You observe the space, then approach when you feel ready.",
        impact: { EI: 1 },
      },
    ],
  },
  {
    id: 10,
    context: ["Problem‑solving", "Now vs later"],
    title: "Fixing a recurring issue",
    body:
      "You notice a recurring problem in your daily routine.",
    choices: [
      {
        id: "a",
        label: "You tweak a specific step right away",
        description:
          "You look at the exact part that keeps failing and adjust it.",
        impact: { SN: -1 },
      },
      {
        id: "b",
        label: "You step back to rethink the system",
        description:
          "You zoom out to see if the whole approach needs to change.",
        impact: { SN: 1 },
      },
    ],
  },
  {
    id: 11,
    context: ["Feedback", "Honesty"],
    title: "Giving a friend difficult feedback",
    body:
      "A close friend asks you for honest feedback on something important to them.",
    choices: [
      {
        id: "a",
        label: "You lead with the most accurate view",
        description:
          "You share your honest assessment, even if it might sting a little, then soften.",
        impact: { TF: -1 },
      },
      {
        id: "b",
        label: "You lead with care for their feelings",
        description:
          "You share what you appreciate first and gently offer suggestions.",
        impact: { TF: 1 },
      },
    ],
  },
  {
    id: 12,
    context: ["Daily life", "Flexibility"],
    title: "A long to‑do list",
    body:
      "Your list for the day has more items than you can realistically finish.",
    choices: [
      {
        id: "a",
        label: "You prioritize and lock in a plan",
        description:
          "You decide what must get done and commit to that order.",
        impact: { JP: -1 },
      },
      {
        id: "b",
        label: "You keep options open and adapt",
        description:
          "You start somewhere and adjust as the day unfolds.",
        impact: { JP: 1 },
      },
    ],
  },
  {
    id: 13,
    context: ["Work", "Focus"],
    title: "Choosing a workspace",
    body:
      "You can choose where to work for the afternoon.",
    choices: [
      {
        id: "a",
        label: "A lively space with people around",
        description:
          "Background chatter and movement energize you.",
        impact: { EI: -1 },
      },
      {
        id: "b",
        label: "A quiet corner away from interruptions",
        description:
          "You focus best when you can close the door on distractions.",
        impact: { EI: 1 },
      },
    ],
  },
  {
    id: 14,
    context: ["Ideas", "Concrete vs abstract"],
    title: "How you tell stories",
    body:
      "You're telling someone about a meaningful experience you had.",
    choices: [
      {
        id: "a",
        label: "You focus on what actually happened",
        description:
          "You describe who was there, what you did, and the sequence of events.",
        impact: { SN: -1 },
      },
      {
        id: "b",
        label: "You focus on what it meant to you",
        description:
          "You talk about the insight you gained and why it mattered.",
        impact: { SN: 1 },
      },
    ],
  },
  {
    id: 15,
    context: ["Conflict", "Decision"],
    title: "Disagreeing in a group",
    body:
      "In a group discussion, most people want one option and you strongly prefer another.",
    choices: [
      {
        id: "a",
        label: "You argue for the most logical outcome",
        description:
          "You explain your reasoning clearly, even if it makes things tense.",
        impact: { TF: -1 },
      },
      {
        id: "b",
        label: "You weigh harmony heavily",
        description:
          "You share your view, but you don't want anyone to feel bulldozed.",
        impact: { TF: 1 },
      },
    ],
  },
  {
    id: 16,
    context: ["Planning", "Time"],
    title: "Deadline approaches",
    body:
      "A personal project deadline is coming up in a week.",
    choices: [
      {
        id: "a",
        label: "You schedule specific times to work on it",
        description:
          "You carve out blocks in your calendar and stick to them.",
        impact: { JP: -1 },
      },
      {
        id: "b",
        label: "You trust you'll get a burst of energy",
        description:
          "You leave it flexible and expect to focus when the mood hits.",
        impact: { JP: 1 },
      },
    ],
  },
  {
    id: 17,
    context: ["Social", "Spontaneity"],
    title: "Last‑minute invitation",
    body:
      "A friend invites you to something fun tonight with just an hour's notice.",
    choices: [
      {
        id: "a",
        label: "You feel energized and likely say yes",
        description:
          "It sounds fun, and the spontaneity adds to it.",
        impact: { EI: -1, JP: 1 },
      },
      {
        id: "b",
        label: "You'd rather have had notice",
        description:
          "You might still go, but you'd strongly prefer plans you can prepare for.",
        impact: { EI: 1, JP: -1 },
      },
    ],
  },
  {
    id: 18,
    context: ["Thinking", "Head vs heart"],
    title: "A choice that affects someone you care about",
    body:
      "You need to make a decision that affects someone close to you as well as your own goals.",
    choices: [
      {
        id: "a",
        label: "You lean into what's most fair overall",
        description:
          "You consider principles, long‑term consequences, and try to be even‑handed.",
        impact: { TF: -1, SN: -1 },
      },
      {
        id: "b",
        label: "You lean into what will hurt the least",
        description:
          "You focus more on emotional impact and preserving the relationship.",
        impact: { TF: 1, SN: 1 },
      },
    ],
  },
];

// Guard: ensure we have exactly TOTAL_QUESTIONS scenarios
const questionTotal = Math.min(TOTAL_QUESTIONS, scenarios.length);

// SECTION: Results content by type

const typeProfiles = {
  INTJ: {
    operate:
      "You tend to zoom out, spot patterns, and quietly build long‑range plans. You often prefer depth over breadth and may need time alone to recharge your ideas.",
    strengths: [
      "See patterns and possibilities others might miss",
      "Comfortable making independent, strategic decisions",
      "Value competence and continuous improvement",
    ],
    weaknesses: [
      "Can overlook emotional undercurrents or small human needs",
      "May be perceived as distant or overly critical",
      "Can get stuck in over‑planning and hesitate to share ‘unfinished’ ideas",
    ],
    opposite: {
      code: "ESFP",
      tips: [
        "Notice how ESFPs bring energy into the present moment instead of the future.",
        "Share your ideas in concrete, experience‑based ways so they can engage.",
        "Appreciate their spontaneity as a complement to your planning, not a threat.",
      ],
    },
  },
  INFP: {
    operate:
      "You navigate life by a strong inner compass of values. You often notice the emotional ‘tone’ of situations and imagine how things could be more humane and authentic.",
    strengths: [
      "Deep empathy and sensitivity to others' experiences",
      "Rich imagination and ability to see meaning in small things",
      "Loyalty to people and causes that matter to you",
    ],
    weaknesses: [
      "May avoid conflict even when a hard conversation is needed",
      "Can idealize people or situations and feel disappointed when reality is messier",
      "Might struggle with mundane details and follow‑through",
    ],
    opposite: {
      code: "ESTJ",
      tips: [
        "See how ESTJs create structure that can actually protect what you care about.",
        "Share your values clearly—many ESTJs appreciate straightforward clarity.",
        "Recognize that their directness is often care expressed as responsibility.",
      ],
    },
  },
  ENFP: {
    operate:
      "You move through life following curiosity, connection, and possibility. Ideas spark quickly, especially when you're around people.",
    strengths: [
      "Energize others with enthusiasm and vision",
      "Easily see connections between people, ideas, and opportunities",
      "Open‑minded and often accepting of differences",
    ],
    weaknesses: [
      "May struggle to finish what you enthusiastically start",
      "Can overextend yourself by saying yes to too many things",
      "Might avoid routine tasks until they become urgent",
    ],
    opposite: {
      code: "ISTJ",
      tips: [
        "Notice how ISTJs keep things stable so your ideas have a base to land on.",
        "Share how your ideas can work in practice to build their trust.",
        "Appreciate their consistency as a form of care, even if it feels cautious.",
      ],
    },
  },
  ISTJ: {
    operate:
      "You like to know what's expected and to do it well. You often remember details others forget and feel responsible for keeping things running.",
    strengths: [
      "Reliable follow‑through and sense of duty",
      "Strong memory for facts, details, and procedures",
      "Calm presence in crisis because you lean on what you know works",
    ],
    weaknesses: [
      "May resist change that feels untested or vague",
      "Can underestimate the value of experimentation and play",
      "Might come across as overly serious or critical when stressed",
    ],
    opposite: {
      code: "ENFP",
      tips: [
        "Notice how ENFPs bring fresh options you might not have considered.",
        "Share your practical concerns; many ENFPs appreciate someone grounding the vision.",
        "Allow some flexibility for exploration—it can lead to better long‑term solutions.",
      ],
    },
  },
  // Default profile used when a type isn't explicitly customized
};

// Fallback generator for any MBTI code not fully defined above
function buildDefaultProfile(code, letters) {
  const [e, n, t, j] = letters;
  const energy = e === "E" ? "Extraverted" : "Introverted";
  const info = n === "S" ? "Sensing" : "Intuitive";
  const decide = t === "T" ? "Thinking" : "Feeling";
  const lifestyle = j === "J" ? "Judging" : "Perceiving";

  return {
    operate:
      `You show a pattern of ${energy.toLowerCase()} energy, ${info.toLowerCase()} information gathering, ${decide.toLowerCase()} decision‑making, and a ${lifestyle.toLowerCase()} relationship to structure. These preferences are not rules, just the paths you seemed to favor in this story.`,
    strengths: [
      `You can often lean on your ${energy.toLowerCase()} style when connecting with others.`,
      `Your way of taking in information (${info.toLowerCase()}) helps you notice things others might not.`,
      `Your ${decide.toLowerCase()} approach can bring clarity when choices feel muddy.`,
    ],
    weaknesses: [
      `With strong preferences, opposite styles can feel confusing or frustrating at first.`,
      `You may over‑use your favorite modes, especially under stress.`,
      `Important perspectives (including your own lesser‑used side) can get left out if you rush.`,
    ],
    opposite: inferOpposite(code),
  };
}

function inferOpposite(code) {
  const map = {
    E: "I",
    I: "E",
    S: "N",
    N: "S",
    T: "F",
    F: "T",
    J: "P",
    P: "J",
  };
  const opposite = code
    .split("")
    .map((c) => map[c] || c)
    .join("");
  return {
    code: opposite,
    tips: [
      `Your opposite type, ${opposite}, is not your enemy—it is a mirror showing strengths you might under‑use.`,
      "Instead of asking 'who is right?', ask 'what might they be seeing that I'm missing?'",
      "Try borrowing one of their typical moves in low‑stakes situations to stretch your own range.",
    ],
  };
}

// SECTION: DOM hooks

const storyTitleEl = document.getElementById("storyTitle");
const storyBodyEl = document.getElementById("storyBody");
const storyContextEl = document.getElementById("storyContext");
const choicesContainerEl = document.getElementById("choicesContainer");

const progressFillEl = document.getElementById("progressFill");
const questionIndexEl = document.getElementById("questionIndex");
const questionTotalEl = document.getElementById("questionTotal");

const axisEIEl = document.getElementById("axisEI");
const axisSNEl = document.getElementById("axisSN");
const axisTFEl = document.getElementById("axisTF");
const axisJPEl = document.getElementById("axisJP");

const reflectionPromptEl = document.getElementById("reflectionPrompt");

const startGameBtn = document.getElementById("startGame");
const restartIntroBtn = document.getElementById("restartIntro");

const resultsLayerEl = document.getElementById("resultsLayer");
const resultsTitleEl = document.getElementById("resultsTitle");
const resultsCodeEl = document.getElementById("resultsCode");
const resultsOperateEl = document.getElementById("resultsOperate");
const resultsStrengthsEl = document.getElementById("resultsStrengths");
const resultsWeaknessesEl = document.getElementById("resultsWeaknesses");
const resultsOppositeTypeEl = document.getElementById("resultsOppositeType");
const resultsOppositeTipsEl = document.getElementById("resultsOppositeTips");

const resultsRestartBtn = document.getElementById("resultsRestart");
const resultsCloseBtn = document.getElementById("closeResults");
const resultsCloseSecondaryBtn = document.getElementById("resultsCloseSecondary");

// SECTION: Utility functions

function resetState() {
  state.currentIndex = 0;
  state.finished = false;
  state.scores = { EI: 0, SN: 0, TF: 0, JP: 0 };
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function updateProgress() {
  const indexDisplay = state.currentIndex + 1;
  questionIndexEl.textContent = indexDisplay > questionTotal ? questionTotal : indexDisplay;
  questionTotalEl.textContent = questionTotal;
  const ratio = clamp(state.currentIndex / questionTotal, 0, 1);
  progressFillEl.style.width = `${Math.round(ratio * 100)}%`;
}

function updateAxisBars() {
  const maxScore = 8; // approximate range; keeps animations gentle
  const makeScale = (score) => {
    const normalized = clamp((score + maxScore) / (2 * maxScore), 0, 1); // 0..1
    return 0.2 + normalized * 0.8; // avoid 0 width
  };

  axisEIEl.style.transform = `scaleX(${makeScale(state.scores.EI)})`;
  axisSNEl.style.transform = `scaleX(${makeScale(state.scores.SN)})`;
  axisTFEl.style.transform = `scaleX(${makeScale(state.scores.TF)})`;
  axisJPEl.style.transform = `scaleX(${makeScale(state.scores.JP)})`;
}

const reflectionSnippets = [
  "Notice if your choices lean toward comfort, impact, or connection.",
  "Is there a moment where you surprised yourself with a choice? That’s useful data.",
  "Opposite preferences aren’t wrong—they’re different ways of caring about the world.",
  "If someone chose the opposite answer to you, what might they be valuing?",
];

function updateReflection() {
  const step = state.currentIndex % reflectionSnippets.length;
  reflectionPromptEl.textContent = reflectionSnippets[step];
}

function renderContextPills(context) {
  storyContextEl.innerHTML = "";
  context.forEach((tag) => {
    const pill = document.createElement("span");
    pill.className = "story-context__pill";
    pill.textContent = tag;
    storyContextEl.appendChild(pill);
  });
}

function renderChoices(choices) {
  choicesContainerEl.innerHTML = "";

  choices.forEach((choice, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "choice-btn";
    btn.setAttribute("data-choice-id", choice.id);

    const bullet = document.createElement("span");
    bullet.className = "choice-btn__bullet";
    bullet.textContent = String.fromCharCode(65 + idx); // A, B, C...

    const textWrapper = document.createElement("span");
    const label = document.createElement("span");
    label.className = "choice-btn__label";
    label.textContent = choice.label;

    const desc = document.createElement("span");
    desc.className = "choice-btn__description";
    desc.textContent = choice.description;

    textWrapper.appendChild(label);
    textWrapper.appendChild(desc);

    btn.appendChild(bullet);
    btn.appendChild(textWrapper);

    btn.addEventListener("click", () => handleChoice(choice));

    choicesContainerEl.appendChild(btn);
  });
}

// SECTION: Core game flow

function showIntro() {
  storyTitleEl.textContent = "Welcome to your MBTI story";
  storyBodyEl.innerHTML =
    "You'll step through small, everyday moments and choose what you would <strong>actually</strong> do. There's no timer, no right answers, and no prize for being who you think you should be.";
  renderContextPills(["Before you begin"]);
  choicesContainerEl.innerHTML = "";

  updateProgress();
  updateAxisBars();
  updateReflection();
}

function renderCurrentScenario() {
  const scenario = scenarios[state.currentIndex];
  if (!scenario) {
    finishGame();
    return;
  }

  storyTitleEl.textContent = scenario.title;
  storyBodyEl.textContent = scenario.body;
  renderContextPills(scenario.context);
  renderChoices(scenario.choices);

  updateProgress();
  updateReflection();
}

function applyImpact(impact) {
  Object.entries(impact).forEach(([axis, delta]) => {
    if (state.scores[axis] == null) return;
    state.scores[axis] += delta;
  });
  updateAxisBars();
}

function handleChoice(choice) {
  if (state.finished) return;

  applyImpact(choice.impact || {});
  state.currentIndex += 1;

  if (state.currentIndex >= questionTotal) {
    finishGame();
  } else {
    renderCurrentScenario();
  }
}

function deriveType() {
  const axisLetter = (axisKey, negativeLetter, positiveLetter) => {
    const score = state.scores[axisKey];
    if (score < 0) return negativeLetter;
    if (score > 0) return positiveLetter;
    // tie‑breaker: lean toward more common self‑report for neutrality
    return positiveLetter;
  };

  const EorI = axisLetter("EI", "E", "I");
  const SorN = axisLetter("SN", "S", "N");
  const TorF = axisLetter("TF", "T", "F");
  const JorP = axisLetter("JP", "J", "P");

  const code = `${EorI}${SorN}${TorF}${JorP}`;
  return { code, letters: [EorI, SorN, TorF, JorP] };
}

function populateResults() {
  const { code, letters } = deriveType();

  const prettyAxis = {
    E: "Extraversion",
    I: "Introversion",
    S: "Sensing",
    N: "Intuition",
    T: "Thinking",
    F: "Feeling",
    J: "Judging",
    P: "Perceiving",
  };

  const typeLabelFallback = `${code}`;
  const axisDescription = `(${prettyAxis[letters[0]]} · ${prettyAxis[letters[1]]} · ${prettyAxis[letters[2]]} · ${prettyAxis[letters[3]]})`;

  const profile = typeProfiles[code] || buildDefaultProfile(code, letters);

  resultsTitleEl.textContent = `${typeLabelFallback}`;
  resultsCodeEl.textContent = axisDescription;
  resultsOperateEl.textContent = profile.operate;

  resultsStrengthsEl.innerHTML = "";
  profile.strengths.forEach((s) => {
    const li = document.createElement("li");
    li.textContent = s;
    resultsStrengthsEl.appendChild(li);
  });

  resultsWeaknessesEl.innerHTML = "";
  profile.weaknesses.forEach((w) => {
    const li = document.createElement("li");
    li.textContent = w;
    resultsWeaknessesEl.appendChild(li);
  });

  const oppositeBlock = profile.opposite || inferOpposite(code);
  resultsOppositeTypeEl.textContent = `Often opposite of ${code}: ${oppositeBlock.code}`;

  resultsOppositeTipsEl.innerHTML = "";
  oppositeBlock.tips.forEach((tip) => {
    const li = document.createElement("li");
    li.textContent = tip;
    resultsOppositeTipsEl.appendChild(li);
  });
}

function openResults() {
  populateResults();
  resultsLayerEl.classList.add("is-visible");
  resultsLayerEl.setAttribute("aria-hidden", "false");

  // Confetti celebration – gentle, not overwhelming
  if (typeof window !== "undefined" && typeof window.confetti === "function") {
    window.confetti({
      particleCount: 120,
      spread: 70,
      origin: { x: 0.5, y: 0.5 },
      ticks: 200,
      scalar: 0.9,
    });
  }
}

function closeResults() {
  resultsLayerEl.classList.remove("is-visible");
  resultsLayerEl.setAttribute("aria-hidden", "true");
}

function finishGame() {
  state.finished = true;
  updateProgress();
  openResults();
}

function restartGame() {
  resetState();
  closeResults();
  showIntro();
}

// SECTION: Event wiring

startGameBtn.addEventListener("click", () => {
  state.currentIndex = 0;
  state.finished = false;
  renderCurrentScenario();
});

restartIntroBtn.addEventListener("click", () => {
  restartGame();
});

resultsRestartBtn.addEventListener("click", () => {
  restartGame();
});

resultsCloseBtn.addEventListener("click", () => {
  closeResults();
});

resultsCloseSecondaryBtn.addEventListener("click", () => {
  closeResults();
});

resultsLayerEl.addEventListener("click", (event) => {
  if (event.target === resultsLayerEl) {
    closeResults();
  }
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeResults();
  }
});

// SECTION: Initial render

questionTotalEl.textContent = questionTotal;
resetState();
showIntro();
updateAxisBars();
