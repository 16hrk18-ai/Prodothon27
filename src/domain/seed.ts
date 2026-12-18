/**
 * Development seed data. EVERYTHING here is placeholder content and is flagged
 * `isPlaceholder: true` so the public site shows a "sample" badge.
 * No official dates, prizes, rules, speakers or statistics are invented.
 */
import type { Doc } from "./types";

export type SeedDb = Record<string, Doc[]>;

const T = "2026-12-01T00:00:00.000Z";
const base = (id: string, extra: Record<string, unknown>): Doc => ({
  id,
  status: "published",
  isPlaceholder: true,
  createdAt: T,
  updatedAt: T,
  ...extra,
});

export const EVENT_IDS = {
  paper: "evt_paper",
  stick: "evt_stick",
  roborush: "evt_roborush",
  cad: "evt_cad",
  meishu: "evt_meishu",
  crack: "evt_crack",
} as const;
export const WORKSHOP_ID = "wrk_gishnu";

/** Bump when the bundled content changes; the dev store then migrates untouched legacy sample content (see migrateSeed). */
export const SEED_VERSION = 3;

const lines = (...l: string[]) => l.join("\n");

function buildEvents(): Doc[] {
  const reg = (slug: string) => `https://docs.google.com/forms/d/e/PLACEHOLDER-${slug}/viewform`;
  // Source: the organisers' event description documents (Dec 2026). Dates were written dd/mm/yyyy: 05/03/2027 and 06/03/2027 → 5 and 6 March 2027.
  // Student roll numbers from the documents are intentionally NOT published. Registration links are still placeholders.
  const common = { isPlaceholder: false, coordinatorName: "", coordinatorEmail: "", coordinatorPhone: "", venue: "" };
  return [
    base(EVENT_IDS.meishu, {
      ...common,
      slug: "the-production-meishu",
      name: "The Production Meishu",
      categoryId: "cat_management",
      logo: "",
      banner: "/placeholders/banner-2.svg",
      shortDescription: "A team case-study challenge: solve an industrial product problem with design, materials, process planning and cost estimation, using Industry 4.0 thinking.",
      fullDescription: lines(
        "Participants are given a product-related problem statement or industrial case study on the day of the event. Working in teams, they develop feasible solutions by integrating product design, material selection, manufacturing process planning and cost estimation, with a focus on Smart Factories and Industry 4.0 technologies such as IoT, automation, artificial intelligence and digital manufacturing.",
        "",
        "To make the event more challenging, teams also face an unexpected industrial constraint during preparation. They must adapt their solutions by incorporating smart manufacturing concepts while considering productivity, cost-effectiveness, quality and sustainability.",
        "",
        "The event evaluates technical knowledge, creativity, decision-making and the ability to apply Industry 4.0 concepts to real-world manufacturing challenges."
      ),
      topics: "",
      roundDetails: lines(
        "Single round — case study and presentation",
        "The case study is handed out on the day. Each team gets a fixed preparation time, an extra industrial constraint is introduced during preparation, and the final solution must address it. Presentation: up to 6 slides in the official template, 5 minutes plus a 2-minute Q&A."
      ),
      rules: lines(
        "The case study will be provided on the day of the event.",
        "Participants must work in teams of 2–3 members.",
        "Each team is allotted a stipulated preparation time to develop its solution.",
        "An additional industrial constraint will be introduced during the preparation period.",
        "Participants must incorporate the additional challenge into their final solution.",
        "The presentation must not exceed six slides, following the official template.",
        "Each team gets 5 minutes to present, followed by a 2-minute Q&A session.",
        "All presentations must demonstrate originality, technical accuracy and practical feasibility.",
        "Participants must bring their own laptops.",
        "Mobile phones are strictly prohibited during the event.",
        "Writing sheets will be provided for rough calculations and planning.",
        "Once submitted, presentations cannot be modified.",
        "Prizes will be awarded to the top three teams in each category (PSG and Non-PSG)."
      ),
      evaluationCriteria: lines(
        "Product design and innovation — 10 marks",
        "Sustainability and economic feasibility — 10 marks",
        "Problem-solving and decision-making — 10 marks",
        "Presentation skills and technical justification — 10 marks",
        "Question and answer session — 10 marks",
        "Total — 50 marks"
      ),
      teamSize: "Team of 2–3 members",
      rounds: "1",
      expectedParticipants: "30 teams",
      eligibility: "PSG and Non-PSG teams (judged and awarded in separate categories)",
      facultyGuides: lines("Dr. S. Elangovan", "Dr. C. Vigneswaran", "Dr. R. Rajamani", "Dr. R. Rajesh"),
      studentCoordinators: lines("Dhanalakshmi K", "Vinoth A"),
      date: "2027-03-05",
      time: "09:30",
      endTime: "12:30",
      registrationUrl: reg("the-production-meishu"),
      featured: true,
      order: 1,
    }),
    base(EVENT_IDS.paper, {
      ...common,
      slug: "paper-project-presentation",
      name: "Paper / Project Presentation",
      categoryId: "cat_technical",
      logo: "",
      banner: "/placeholders/banner-1.svg",
      shortDescription: "An academic platform to present technical papers or project models and case studies on emerging Mechanical and allied-stream topics.",
      fullDescription: lines(
        "Paper / Project Presentation is an academic platform created to encourage students to showcase their innovative thinking, technical research and engineering problem-solving skills. The event promotes knowledge sharing, critical thinking and collaborative learning through discussions on emerging trends in the industry.",
        "",
        "Participants can present Technical Papers or Project Models / Case Studies related to the suggested domains. Any technical paper from the Mechanical stream is welcome, but content that focuses on the listed topics is preferred. Topics can come from Production, Mechanical, Mechatronics, Automobile or Industrial Engineering."
      ),
      topics: lines(
        "Artificial Intelligence in Manufacturing",
        "Digital Twin Technology",
        "Industry 5.0 and Smart Manufacturing",
        "Smart and Advanced Materials",
        "Additive Manufacturing and Design Optimization",
        "Robotics and Industrial Automation",
        "Automated Material Handling Systems",
        "Advanced Battery Technologies",
        "Hydrogen and Fuel Cell Technology",
        "Waste Heat Recovery and Energy Efficiency"
      ),
      roundDetails: lines(
        "Single round — presentation and Q&A",
        "Each presentation is allotted 8–10 minutes, followed by a Question & Answer session. Abstract submission is mandatory before the full paper submission."
      ),
      rules: lines(
        "Participants may present individually or in a team of a maximum of two members.",
        "The submitted paper must be original and free from plagiarism.",
        "Topics should be technical or research-oriented and relevant to the event theme.",
        "Abstract submission is mandatory prior to full paper submission.",
        "Each presentation will be allotted 8–10 minutes, followed by a Question & Answer session.",
        "Presentations must be prepared and delivered using Microsoft PowerPoint (PPT).",
        "Participants are required to carry their presentation on a pen drive.",
        "College ID card must be presented at the time of participation.",
        "Evaluation will be based on content quality, innovation, clarity and presentation skills.",
        "The decision of the judges shall be final and binding.",
        "Any form of misconduct or plagiarism will result in immediate disqualification.",
        "Certificates will be issued to all participants."
      ),
      evaluationCriteria: lines(
        "Technical content and subject knowledge",
        "Originality and innovation",
        "Methodology and analysis",
        "Presentation skills",
        "Quality and clarity of PowerPoint slides",
        "Response to questions (Q&A session)",
        "Time management"
      ),
      teamSize: "Individual or a team of up to 2",
      rounds: "1",
      expectedParticipants: "30 teams",
      eligibility: "Open to students from all academic years.",
      facultyGuides: lines("Dr. Hari Chealvan S", "Dr. Naveen Anthuvan R", "Dr. Pratheesh Kumar M R", "Dr. Jayakrishnan Namboothiri", "Dr. Jagatheeshkumar S", "Dr. J Pradeep Kumar"),
      studentCoordinators: lines("Neka S", "Karunya V", "Gurubalan M"),
      date: "2027-03-05",
      time: "12:30",
      endTime: "16:00",
      registrationUrl: reg("paper-project-presentation"),
      featured: true,
      order: 2,
    }),
    base(EVENT_IDS.cad, {
      ...common,
      slug: "cad-master-challenge",
      name: "CAD Master Challenge",
      categoryId: "cat_technical",
      logo: "",
      banner: "/placeholders/banner-3.svg",
      shortDescription: "The CAD CAM event: a two-round individual contest in 3D part modelling and reverse engineering, judged on speed and design precision.",
      fullDescription: lines(
        "The CAD Master Challenge is a two-round technical competition designed to test participants’ 3D modelling, assembly and animation skills using CAD software. It evaluates both speed and design precision, and pushes participants to show creativity and technical excellence in computer-aided design.",
        "",
        "Objectives: assess proficiency in CAD modelling, assembly and motion animation; encourage quick thinking, precision and time management in 3D design; build understanding of design visualisation and mechanical motion through CAD tools; and identify and reward the most skilled and efficient CAD designers."
      ),
      topics: "",
      roundDetails: lines(
        "Round 1 — Part modelling (elimination round)",
        "Participants receive 2D drawings or design specifications and must create accurate 3D part models within the time limit. Judged on accuracy, completion time and model constraints. The fastest 10 (or 5) participants to finish correctly qualify for Round 2.",
        "",
        "Round 2 — Reverse engineering modelling (final round)",
        "Participants receive a fully assembled product or mechanism. They analyse its structure, identify the individual components, understand the working principle and reverse engineer it by creating a detailed 3D model or assembly that accurately replicates the original, including its components and functionality."
      ),
      rules: "",
      evaluationCriteria: lines(
        "Round 1 — accuracy",
        "Round 1 — completion time",
        "Round 1 — model constraints",
        "Round 2 — accuracy of component identification and modelling",
        "Round 2 — assembly accuracy and functional understanding",
        "Round 2 — time taken to complete the task"
      ),
      teamSize: "Individual",
      rounds: "2",
      expectedParticipants: "40 participants",
      eligibility: "To be announced",
      facultyGuides: lines("Dr. Renjin J Bright D"),
      studentCoordinators: lines("Manjuswetha S V", "Sunanthika S", "Arunesh", "Gobinath"),
      date: "2027-03-06",
      time: "09:00",
      endTime: "12:00",
      registrationUrl: reg("cad-master-challenge"),
      featured: true,
      order: 3,
    }),
    base(EVENT_IDS.crack, {
      ...common,
      slug: "crack-it-track-it",
      name: "Crack It! Track It!",
      categoryId: "cat_open",
      logo: "",
      banner: "/placeholders/banner-4.svg",
      shortDescription: "The game plan of Prodothon ’27: a code-breaking round followed by a head-to-head pipe-track challenge. Open to all departments.",
      fullDescription: lines(
        "Crack It! Track It! combines a fast-paced parallel code-breaking round with a head-to-head pipe-track challenge. It is open to students of all departments and tests teamwork, logical thinking, basic technical awareness and coordination under time pressure. No prior domain-specific engineering knowledge is required.",
        "",
        "Maximum score: 95 points (50 in Round 1 + 45 in Round 2)."
      ),
      topics: "",
      roundDetails: lines(
        "Round 1 — Secret Number Code (50 points)",
        "Up to 5 teams of 3 compete at the same time, each with its own set of 10 coded slips. Every letter A–Z is mapped to a number in a mixed order; teams decode each number sequence into a word from general science, technology and familiar technical concepts. Teams have 1 minute to solve as many of the 10 words as they can, 5 points each. Phones, calculators and electronic gadgets are not allowed. A tie is broken by a 10-second round with a brand-new code — first team to decode wins.",
        "",
        "Round 2 — Pipe Track Challenge (45 points)",
        "Two teams of 3 race head-to-head on identical lanes. Each member holds one half-cut PVC pipe section. Before a section is placed, the organiser asks a medium-difficulty question with a fixed response window (for example 15 seconds). A correct answer earns 10 points and the section is placed; a wrong or late answer costs 5 points and the organiser reveals the answer so the race keeps moving. Once all three sections are placed, the team guides a ball along the track into the target cup without touching it by hand. A dropped ball restarts from the start point (−5 points). Highest Round 2 score wins; fastest completion breaks a tie."
      ),
      rules: lines(
        "All materials (number keys, challenge slips, tie-breaker slips, PVC half-pipes, balls and cups) are provided by the organisers.",
        "Each team must have exactly 3 members.",
        "The event is open to students of all departments.",
        "In Round 1 every team receives a unique set of 10 codes and has 1 minute to solve as many as possible; ties go to a 10-second single-code tie-breaker.",
        "In Round 2 two teams compete in parallel on separate tracks with separate quiz questions.",
        "If a team cannot answer within the time window, a 5-point penalty applies and the organiser reveals the answer so the pipe section can still be placed.",
        "The ball must not be touched directly; if it falls, the team restarts from the designated start point (−5 points).",
        "Mobile phones and electronic gadgets are not permitted during either round.",
        "Judges’ decisions will be final and binding."
      ),
      evaluationCriteria: lines(
        "Round 1 — each correct decoded word: 5 points (maximum 50)",
        "Round 2 — physical challenge (continuous track and ball into the cup): 15 points",
        "Round 2 — each correct quiz answer: 10 points (3 questions, up to 30)",
        "Round 2 — penalties: −5 per missed question and −5 per ball drop",
        "Round 2 maximum: 45 points"
      ),
      teamSize: "Team of 3 members",
      rounds: "2",
      expectedParticipants: "To be announced",
      eligibility: "Open to students of all departments.",
      facultyGuides: lines("Dr. Anand K", "Mr. R Arunprakash"),
      studentCoordinators: lines("Jayantan B", "S Sivaganapathi"),
      date: "2027-03-06",
      time: "13:00",
      endTime: "16:30",
      registrationUrl: reg("crack-it-track-it"),
      featured: false,
      order: 4,
    }),
    base(EVENT_IDS.stick, {
      ...common,
      slug: "stick-it-structure-it",
      name: "Stick It! Structure It!",
      categoryId: "cat_technical",
      logo: "",
      banner: "/placeholders/banner-1.svg",
      shortDescription: "Build the strongest miniature truss bridge with the least material, then load it until it breaks. Inspired by SDG 12.",
      fullDescription: lines(
        "Inspired by the principles of sustainable structural engineering, this event challenges participants to design and construct a miniature simply supported truss bridge using only wooden sticks, adhesive, elastic thread and basic tools. The mission: build the strongest structure with the least amount of material.",
        "",
        "Participants apply structural mechanics, load distribution, tension, compression and truss geometry to create a structure that carries the maximum load at its centre with minimum deflection. During testing, load is applied progressively at mid-span until the structure fails; load capacity, stiffness, stability, material efficiency and overall design decide the result.",
        "",
        "The event connects engineering with Sustainable Development Goal 12 — Responsible Consumption and Production — encouraging smarter design, renewable materials and resource optimisation.",
        "",
        "Design it. Build it. Load it. Break the limits!"
      ),
      topics: "",
      roundDetails: lines(
        "Single round — build and load test",
        "Teams build the truss within the allotted time from organiser-supplied materials, then the model is loaded at its centre until it fails."
      ),
      rules: lines(
        "All required materials (sticks, glue, cutters) are provided by the organisers.",
        "Stick usage must not exceed the announced limit.",
        "Participants must complete the truss within the allotted time.",
        "The use of mobile phones and electronic gadgets is strictly prohibited.",
        "Participants may bring basic tools such as rulers and markers; sticks and glue are not permitted.",
        "The truss must be self-supporting and must adhere to the specified dimensions.",
        "The judges’ decisions shall be final and binding."
      ),
      evaluationCriteria: lines(
        "Maximum load capacity — the highest central point load the simply supported structure withstands before failure",
        "Time to failure — how long the structure sustains the applied central load",
        "Creative and efficient design — load distribution, structural form, creativity and optimal use of material",
        "Material consumption — higher load capacity with the least material (strength-to-weight ratio)"
      ),
      teamSize: "Team of 2–3 members",
      rounds: "1",
      expectedParticipants: "15 teams",
      eligibility: "Open to all years.",
      facultyGuides: lines("Dr. N Muthuram"),
      studentCoordinators: lines("Logeshwaran M", "Nithish E S", "Nuthanasri V R"),
      date: "2027-03-06",
      time: "13:30",
      endTime: "16:30",
      registrationUrl: reg("stick-it-structure-it"),
      featured: false,
      order: 5,
    }),
    base(EVENT_IDS.roborush, {
      ...common,
      slug: "roborush",
      name: "Roborush",
      categoryId: "cat_technical",
      logo: "",
      banner: "/placeholders/banner-3.svg",
      shortDescription: "An autonomous robotics competition: build and program a robot that follows a track, detects obstacles and finishes without any human control.",
      fullDescription: lines(
        "Roborush is an autonomous robotics competition in which teams design, build and program a robot that navigates a predefined track without human intervention. The event tests precision, endurance, sensor integration and real-time decision-making across two challenging rounds.",
        "",
        "The competition gives students from various engineering disciplines hands-on experience in embedded programming, sensor calibration and robot design, while encouraging innovation, logical thinking, teamwork and problem-solving."
      ),
      topics: "",
      roundDetails: lines(
        "Round 1 — Endurance Loop",
        "Complete the maximum number of continuous laps on a predefined line-following track within a fixed time limit. Penalties: manual intervention at any point; failure to follow the guiding line; failure to complete a valid loop or incorrect navigation at turns.",
        "",
        "Round 2 — Obstacle Detection and Avoidance",
        "Navigate from the designated starting point to the finishing point by following the predefined line, detecting obstacles, avoiding them and reacquiring the line to continue. Penalties: manual intervention; failure to follow the line; collision with obstacles; failure to reacquire the line after avoidance; skipping track sections or checkpoints. Penalties may result in point deductions and time penalties."
      ),
      figures: lines(
        "/arenas/roborush-round-1.jpg | Round 1 — Endurance Loop: sample arena",
        "/arenas/roborush-round-2.jpg | Round 2 — Obstacle Detection and Avoidance: sample arena",
        "Note | The width of the line in the arena is 20–25 mm."
      ),
      rules: lines(
        "Fully autonomous operation is mandatory. Manual or remote control is strictly prohibited.",
        "Maximum start dimensions: 150 mm × 150 mm × 120 mm. ±5% tolerance permitted.",
        "The robot must be powered only by onboard batteries (Li-ion, LiPo, NiMH, AA or similar) with voltage ≤ 24 V.",
        "Any standard microcontroller or onboard processor may be used (Arduino, ESP, STM32, Raspberry Pi, etc.).",
        "Wireless communication modules (Bluetooth, Wi-Fi, RF) must not be used during the run.",
        "Sensors such as IR, ultrasonic or proximity sensors are permitted. Camera-based vision systems are not allowed.",
        "Software changes are allowed between rounds; hardware modifications are not permitted.",
        "Each team may use only one robot for the entire event.",
        "Robots must pass dimension inspection before each round.",
        "Robots that cause damage to the arena will be disqualified.",
        "Sharp edges or unsafe components are strictly prohibited.",
        "Judges’ decisions are final and binding."
      ),
      evaluationCriteria: lines(
        "Round 1 · Loops completed — total number of successfully completed loops",
        "Round 1 · Line following — accuracy in detecting and following the guiding line",
        "Round 1 · Efficiency — time efficiency and smoothness of movement",
        "Round 1 · Autonomy — completing the challenge without manual intervention",
        "Round 2 · Line following — accuracy in following the guiding line",
        "Round 2 · Obstacle detection — effective use of onboard sensors",
        "Round 2 · Obstacle avoidance — avoiding obstacles without collision",
        "Round 2 · Line reacquisition — finding the line again after avoiding an obstacle",
        "Round 2 · Finish time — time taken to reach the finishing point",
        "Round 2 · Stability — stable, fully autonomous operation without manual intervention"
      ),
      teamSize: "Team of 2–3 members",
      rounds: "2",
      expectedParticipants: "15 to 20 teams",
      eligibility: "Open to students from all engineering disciplines.",
      facultyGuides: lines("Dr. N Muthuram"),
      studentCoordinators: lines("Nimalan E", "Makeshwaran T", "Kamalika M S"),
      date: "2027-03-06",
      time: "09:00",
      endTime: "12:00",
      registrationUrl: reg("roborush"),
      featured: false,
      order: 6,
    }),
  ];
}

function buildWorkshops(): Doc[] {
  return [
    base(WORKSHOP_ID, {
      isPlaceholder: false,
      slug: "gishnu-gears-workshop",
      title: "Gishnu Gears — From Design to Drive",
      eventId: "",
      logo: "",
      banner: "/placeholders/banner-2.svg",
      shortDescription: "Industry workshop on gear systems, power transmission and advanced manufacturing, led by experts from Gishnu Gears.",
      fullDescription: lines(
        "From Design to Drive: Gear Technology and Advanced Manufacturing.",
        "",
        "The workshop introduces participants to gear systems, power transmission and modern manufacturing techniques. Through interactive sessions and practical demonstrations by industry experts, participants explore gear design, material selection, precision machining and gearbox assembly.",
        "",
        "Real-world industrial case studies show how engineering concepts are applied in practice and what manufacturing challenges look like. The workshop aims to bridge the gap between classroom learning and industry practice while building technical knowledge, practical skills and problem-solving abilities among students from various engineering disciplines."
      ),
      aboutCompany:
        "Gishnu Gears Private Limited is a Coimbatore-based company specialising in precision gears, industrial gearboxes and customised power transmission solutions. With manufacturing roots dating back to 1995, the ISO 9001:2015-certified company serves domestic and international markets.\n\nEquipped with advanced CNC machinery and precision manufacturing facilities, Gishnu Gears focuses on product design, gear manufacturing, assembly and quality assurance for various industrial sectors, with an emphasis on innovation, reliability and engineering excellence.",
      instructor: "Mr. Santhosh / Mr. Navaneeth (Gishnu Gears)",
      expectedParticipants: "150 to 200",
      studentCoordinators: lines("Srivardhny", "S. Kancia Roslin Mary"),
      date: "2027-03-05",
      time: "09:00",
      endTime: "12:00",
      venue: "",
      registrationUrl: "https://docs.google.com/forms/d/e/PLACEHOLDER-gishnu-gears-workshop/viewform",
      order: 1,
    }),
  ];
}

function buildSchedule(): Doc[] {
  const row = (id: string, title: string, eventId: string, date: string, startTime: string, endTime: string, type: string, categoryId: string) =>
    base(id, { isPlaceholder: false, title, eventId, date, startTime, endTime, venue: "", type, categoryId, description: "Venue to be announced." });
  return [
    row("sch_workshop", "Workshop — Gishnu Gears: From Design to Drive", "", "2027-03-05", "09:00", "12:00", "Workshop", ""),
    row("sch_meishu", "The Production Meishu", EVENT_IDS.meishu, "2027-03-05", "09:30", "12:30", "Competition", "cat_management"),
    row("sch_paper", "Paper / Project Presentation", EVENT_IDS.paper, "2027-03-05", "12:30", "16:00", "Competition", "cat_technical"),
    row("sch_cad", "CAD Master Challenge", EVENT_IDS.cad, "2027-03-06", "09:00", "12:00", "Competition", "cat_technical"),
    row("sch_crack", "Crack It! Track It!", EVENT_IDS.crack, "2027-03-06", "13:00", "16:30", "Competition", "cat_open"),
    row("sch_roborush", "Roborush", EVENT_IDS.roborush, "2027-03-06", "09:00", "12:00", "Competition", "cat_technical"),
    row("sch_stick", "Stick It! Structure It!", EVENT_IDS.stick, "2027-03-06", "13:30", "16:30", "Competition", "cat_technical"),
  ];
}

/** Content added in seed v3 (see migrateSeed). */
const ADDED_IN_V3: Record<string, string[]> = { events: ["evt_roborush"], schedule: ["sch_roborush"] };

/** Ids of the original v0.1–0.3 sample content that migrateSeed may replace. */
const LEGACY_IDS: Record<string, string[]> = {
  events: ["evt_sample_1", "evt_sample_2", "evt_sample_3", "evt_sample_4"],
  workshops: ["wrk_sample_1", "wrk_sample_2"],
  schedule: ["sch_1", "sch_2", "sch_3", "sch_4", "sch_5", "sch_6"],
};

/**
 * Upgrades an existing dev database created by an older version: removes the *untouched* legacy sample events,
 * workshops and timetable rows, adds the real ones, and re-points the sample coordinator. Anything an administrator
 * created or edited is left alone. Idempotent.
 */
export function migrateSeed(db: SeedDb, fresh: SeedDb): boolean {
  const meta = (db.meta ??= []);
  const current = Number((meta.find((m) => m.id === "seed") as { version?: number } | undefined)?.version ?? 1);
  if (current >= SEED_VERSION) return false;

  if (current < 2) {
    for (const [key, ids] of Object.entries(LEGACY_IDS)) {
      db[key] = (db[key] ?? []).filter((d) => !(ids.includes(d.id) && d.isPlaceholder === true));
      for (const doc of fresh[key] ?? []) if (!db[key].some((d) => d.id === doc.id)) db[key].push(doc);
    }
  }
  // v3: Roborush added (insert only if missing; never overwrites anything an administrator has edited).
  for (const [key, ids] of Object.entries(ADDED_IN_V3)) {
    db[key] = db[key] ?? [];
    for (const doc of fresh[key] ?? []) if (ids.includes(doc.id) && !db[key].some((d) => d.id === doc.id)) db[key].push(doc);
  }
  const coord = (db.users ?? []).find((u) => u.id === "usr_coord_event1") as { grants?: { eventIds: string[] }[]; name?: string } | undefined;
  if (coord?.grants?.some((g) => g.eventIds?.includes("evt_sample_1"))) {
    const freshCoord = fresh.users.find((u) => u.id === "usr_coord_event1") as unknown as { grants: unknown[]; name: string };
    coord.grants = freshCoord.grants as never;
    coord.name = freshCoord.name;
  }
  for (const j of db.judges ?? []) if (j.eventId === "evt_sample_1") j.eventId = EVENT_IDS.paper;
  const site = (db.settings ?? []).find((x) => x.id === "site") as Record<string, unknown> | undefined;
  if (site && site.countdownTarget === "2027-03-01T09:00" && site.countdownIsPlaceholder === true) {
    site.countdownTarget = "2027-03-05T09:00";
    site.countdownIsPlaceholder = false;
    if (site.eventDatesText === "Dates to be announced") site.eventDatesText = "5–6 March 2027";
  }
  db.meta = meta.filter((m) => m.id !== "seed").concat([{ id: "seed", version: SEED_VERSION } as Doc]);
  return true;
}

export function buildSeed(mainAdminEmail: string): SeedDb {
  return {
    users: [
      {
        id: "usr_main_admin",
        email: mainAdminEmail.toLowerCase(),
        name: "Main Administrator",
        role: "main_admin",
        active: true,
        grants: [],
        createdAt: T,
      },
      {
        id: "usr_coord_event1",
        email: "coordinator.event1@example.invalid",
        name: "Sample Coordinator (Paper / Project Presentation + Schedule)",
        role: "coordinator",
        active: true,
        grants: [
          { module: "events", scope: "events", eventIds: [EVENT_IDS.paper] },
          { module: "schedule", scope: "events", eventIds: [EVENT_IDS.paper] },
        ],
        createdAt: T,
      },
      {
        id: "usr_coord_media",
        email: "coordinator.media@example.invalid",
        name: "Sample Coordinator (Gallery + Sponsors + Announcements)",
        role: "coordinator",
        active: true,
        grants: [
          { module: "gallery", scope: "all", eventIds: [] },
          { module: "sponsors", scope: "all", eventIds: [] },
          { module: "announcements", scope: "all", eventIds: [] },
        ],
        createdAt: T,
      },
    ],
    settings: [
      base("site", {
        tagline: "Beyond the ordinary.",
        heroSubline: "An event by PSG College of Technology. Innovation, creativity and ambition — in one place.",
        countdownTarget: "2027-03-05T09:00",
        countdownIsPlaceholder: false,
        eventDatesText: "5–6 March 2027",
        venueText: "PSG College of Technology, Coimbatore",
        registrationOpen: true,
        aboutText:
          "Prodothon 2027 is organised by PSG College of Technology. This is editable placeholder copy — the official description will be supplied by the organising team.",
        vision: "Placeholder vision statement — to be supplied by the organising team.",
        mission: "Placeholder mission statement — to be supplied by the organising team.",
        institutionName: "PSG College of Technology",
        institutionText: "Placeholder institutional description — official text to be supplied by the college.",
        ctaTitle: "Ready to go beyond the ordinary?",
        ctaText: "Pick your event and register through its own form. Each event has a separate registration link.",
        contactEmail: "",
        contactPhone: "",
        address: "PSG College of Technology, Peelamedu, Coimbatore, Tamil Nadu",
        mapUrl: "",
        instagram: "",
        linkedin: "",
        youtube: "",
        twitter: "",
        facebook: "",
        seoDescription: "Prodothon 2027 — an event by PSG College of Technology. Beyond the ordinary.",
        ogImage: "",
      }),
    ],
    categories: [
      base("cat_technical", { slug: "technical", name: "Technical", description: "Engineering and problem-solving challenges.", order: 1 }),
      base("cat_creative", { slug: "creative", name: "Creative", description: "Design, ideas and storytelling.", order: 2 }),
      base("cat_management", { slug: "management", name: "Management", description: "Strategy, planning and pitching.", order: 3 }),
      base("cat_open", { slug: "open", name: "Open", description: "Fun, quizzes and open-to-all formats.", order: 4 }),
    ],
    events: buildEvents(),
    workshops: buildWorkshops(),
    schedule: buildSchedule(),
    speakers: [1, 2, 3].map((n) =>
      base(`spk_${n}`, { name: `Speaker ${n} (placeholder)`, photo: "/placeholders/avatar.svg", designation: "Designation to be announced", organisation: "Organisation to be announced", bio: "Biography to be supplied.", eventId: "", order: n })
    ),
    judges: [1, 2].map((n) =>
      base(`jdg_${n}`, { name: `Judge ${n} (placeholder)`, photo: "/placeholders/avatar.svg", designation: "Designation to be announced", organisation: "Organisation to be announced", bio: "Biography to be supplied.", eventId: n === 1 ? EVENT_IDS.paper : "", order: n })
    ),
    sponsors: [
      base("spn_1", { name: "Title Sponsor (placeholder)", logo: "/placeholders/logo.svg", tier: "Title", website: "", description: "", order: 1 }),
      base("spn_2", { name: "Platinum Sponsor (placeholder)", logo: "/placeholders/logo.svg", tier: "Platinum", website: "", description: "", order: 2 }),
      base("spn_3", { name: "Gold Sponsor 1 (placeholder)", logo: "/placeholders/logo.svg", tier: "Gold", website: "", description: "", order: 3 }),
      base("spn_4", { name: "Gold Sponsor 2 (placeholder)", logo: "/placeholders/logo.svg", tier: "Gold", website: "", description: "", order: 4 }),
      base("spn_5", { name: "Associate Sponsor (placeholder)", logo: "/placeholders/logo.svg", tier: "Associate", website: "", description: "", order: 5 }),
      base("spn_6", { name: "Media Partner (placeholder)", logo: "/placeholders/logo.svg", tier: "Media Partner", website: "", description: "", order: 6 }),
    ],
    announcements: [
      base("ann_1", { title: "Welcome to the Prodothon 2027 website", description: "Sample announcement. Real announcements are created by coordinators and published by the Main Administrator after approval.", category: "General", priority: "normal", startDate: "", expiryDate: "", link: "" }),
      base("ann_2", { title: "Registrations open soon — each event has its own form", description: "Sample announcement showing a link and higher priority.", category: "Registration", priority: "high", startDate: "", expiryDate: "", link: "/events" }),
    ],
    editions: [
      base("edt_1", {
        slug: "prodothon-2026",
        year: "2026",
        title: "Prodothon 2026",
        summary: "Archive entry for the previous edition. The organising team will add an official summary and highlights.",
        highlights: "",
        cover: "/placeholders/banner-1.svg",
        link: "",
        order: 1,
      }),
    ],
    gallery: [1, 2, 3, 4, 1, 2].map((n, i) =>
      base(`gal_${i + 1}`, { image: `/placeholders/banner-${n}.svg`, caption: `Gallery placeholder ${i + 1}`, editionId: "edt_1", order: i + 1 })
    ),
    faqs: [
      base("faq_1", { question: "How do I register for an event?", answer: "Open the event’s page and press its Register button. Every event has its own separate Google registration form.", category: "Registration", order: 1 }),
      base("faq_2", { question: "Is there a registration fee?", answer: "Placeholder answer — fee details (if any) will be published on each event page.", category: "Registration", order: 2 }),
      base("faq_3", { question: "Can I take part in more than one event?", answer: "Placeholder answer — to be confirmed by the organising team once the schedule is final.", category: "Events", order: 3 }),
      base("faq_4", { question: "Who can participate?", answer: "Eligibility is listed on each event’s page. Placeholder until confirmed.", category: "Events", order: 4 }),
      base("faq_5", { question: "Where will Prodothon 2027 take place?", answer: "The event is organised by PSG College of Technology. Final venues will be listed on each event page.", category: "Venue", order: 5 }),
      base("faq_6", { question: "Who do I contact with a question?", answer: "Use the Contact page, or the coordinator listed on the event’s page.", category: "General", order: 6 }),
    ],
    contacts: [
      base("con_1", { name: "Coordinator 1 (placeholder)", role: "Overall coordinator", email: "", phone: "", link: "", order: 1 }),
      base("con_2", { name: "Coordinator 2 (placeholder)", role: "Registrations", email: "", phone: "", link: "", order: 2 }),
    ],
    team: [1, 2, 3, 4].map((n) => base(`tem_${n}`, { name: `Team member ${n} (placeholder)`, role: "Role to be announced", photo: "/placeholders/avatar.svg", bio: "", order: n })),
    brochure: [
      base("bro_1", { title: "Prodothon 2027 brochure (placeholder)", fileUrl: "/brochure/prodothon-2027-brochure-placeholder.pdf", description: "Placeholder PDF — replace with the official brochure.", order: 1 }),
    ],
    meta: [{ id: "seed", version: SEED_VERSION } as Doc],
    submissions: [],
    activity: [],
    enquiries: [],
    subscribers: [],
  };
}
