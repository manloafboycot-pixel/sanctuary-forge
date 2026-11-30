import React, { useMemo, useState } from "react";

type ClassId =
  | "barbarian"
  | "druid"
  | "necromancer"
  | "rogue"
  | "sorcerer"
  | "spiritborn"
  | "paladin"
  | "warlock";

type PlannerMode = "beginner" | "intermediate" | "veteran";

interface SkillDef {
  id: string;
  name: string;
  category: "Basic" | "Core" | "Utility / Mastery" | "Ultimate";
  maxRank: number;
  resourceCost: number;
  luckyHit: number;
  tags: string[];
  beginnerTip: string;
  mechanicSummary: string;
}

interface ClassInfo {
  id: ClassId;
  name: string;
  resource: string;
  primaryStat: string;
  mechanic: string;
  accent: string;
  skills: SkillDef[];
}

interface BuildPreset {
  id: string;
  title: string;
  classId: ClassId;
  tier: string;
  summary: string;
  levelingSteps: { range: string; focus: string; tip: string }[];
  skillRanks: Record<string, number>;
  gearChecklist: { slot: string; aspect: string; dungeon: string; topStats: string }[];
  paragonMilestones: string[];
  additiveBonus: number;
  multipliers: { label: string; value: number }[];
}

const CLASSES: ClassInfo[] = [
  {
    id: "barbarian",
    name: "Barbarian",
    resource: "Fury",
    primaryStat: "Strength",
    mechanic: "Arsenal System",
    accent: "#ef4444",
    skills: [
      { id: "barb_lunge", name: "Lunging Strike", category: "Basic", maxRank: 15, resourceCost: 0, luckyHit: 50, tags: ["Mobility", "Bleed"], beginnerTip: "Dashes to foes and builds Fury fast while moving between packs.", mechanicSummary: "Lunges forward, generates Fury, and applies Bleed with upgrades." },
      { id: "barb_hota", name: "Hammer of the Ancients", category: "Core", maxRank: 15, resourceCost: 35, luckyHit: 40, tags: ["Core", "Overpower", "AoE"], beginnerTip: "Main heavy slam for crushing groups of enemies.", mechanicSummary: "Slams a heavy blow in a frontal arc with strong area scaling." },
      { id: "barb_shout", name: "War Cry", category: "Utility / Mastery", maxRank: 15, resourceCost: 0, luckyHit: 0, tags: ["Buff", "Damage Reduction"], beginnerTip: "Boosts your damage and helps keep you alive.", mechanicSummary: "Grants bonus damage and Damage Reduction for several seconds." },
      { id: "barb_wrath", name: "Wrath of the Berserker", category: "Ultimate", maxRank: 15, resourceCost: 0, luckyHit: 25, tags: ["Berserking", "Movement Speed"], beginnerTip: "Big burst button for elites and bosses.", mechanicSummary: "Grants Berserking, movement speed, and scaling damage." }
    ]
  },
  {
    id: "druid",
    name: "Druid",
    resource: "Spirit",
    primaryStat: "Willpower",
    mechanic: "Spirit Boons",
    accent: "#22c55e",
    skills: [
      { id: "druid_storm", name: "Storm Strike", category: "Basic", maxRank: 15, resourceCost: 0, luckyHit: 25, tags: ["Vulnerable", "Damage Reduction"], beginnerTip: "Generates Spirit while making targets Vulnerable and toughening you up.", mechanicSummary: "Chains lightning damage, reduces incoming damage, and applies Vulnerable." },
      { id: "druid_pulv", name: "Pulverize", category: "Core", maxRank: 15, resourceCost: 35, luckyHit: 33, tags: ["Core", "Overpower", "Crowd Control"], beginnerTip: "Werebear slam that clears screens and stuns nearby foes.", mechanicSummary: "Shapeshifts into Werebear for a wide shockwave with Overpower synergy." },
      { id: "druid_blood", name: "Blood Howl", category: "Utility / Mastery", maxRank: 15, resourceCost: 0, luckyHit: 0, tags: ["Heal", "Attack Speed"], beginnerTip: "Quick emergency heal plus attack speed.", mechanicSummary: "Restores Life and boosts Attack Speed." },
      { id: "druid_cataclysm", name: "Cataclysm", category: "Ultimate", maxRank: 15, resourceCost: 0, luckyHit: 20, tags: ["Storm", "AoE"], beginnerTip: "Calls down storms around you for sustained room clear.", mechanicSummary: "Creates lightning strikes and tornadoes around the caster." }
    ]
  },
  {
    id: "necromancer",
    name: "Necromancer",
    resource: "Essence",
    primaryStat: "Intelligence",
    mechanic: "Book of the Dead",
    accent: "#14b8a6",
    skills: [
      { id: "necro_reap", name: "Reap", category: "Basic", maxRank: 15, resourceCost: 0, luckyHit: 17, tags: ["Corpse", "Damage Reduction"], beginnerTip: "Sweeps enemies and creates Corpses for your other skills.", mechanicSummary: "Arcing Shadow slash that spawns Corpses and grants defense." },
      { id: "necro_spear", name: "Bone Spear", category: "Core", maxRank: 15, resourceCost: 25, luckyHit: 50, tags: ["Core", "Critical Strike", "Vulnerable"], beginnerTip: "Piercing bone projectile that hits hard in a line.", mechanicSummary: "Fires a high-crit bone lance that splits into secondary shards." },
      { id: "necro_ce", name: "Corpse Explosion", category: "Utility / Mastery", maxRank: 15, resourceCost: 0, luckyHit: 33, tags: ["Corpse", "AoE"], beginnerTip: "Detonates Corpses to blow up clustered monsters.", mechanicSummary: "Consumes a Corpse for an area blast with Shadow or Physical options." },
      { id: "necro_army", name: "Army of the Dead", category: "Ultimate", maxRank: 15, resourceCost: 0, luckyHit: 15, tags: ["Minions", "Summon"], beginnerTip: "Calls a wave of exploding skeletal minions.", mechanicSummary: "Summons skeletal waves that detonate near enemies." }
    ]
  },
  {
    id: "rogue",
    name: "Rogue",
    resource: "Energy",
    primaryStat: "Dexterity",
    mechanic: "Specialization",
    accent: "#a855f7",
    skills: [
      { id: "rogue_puncture", name: "Puncture", category: "Basic", maxRank: 15, resourceCost: 0, luckyHit: 35, tags: ["Vulnerable", "Slow"], beginnerTip: "Fast blades that apply Vulnerable and keep Energy flowing.", mechanicSummary: "Throws blades that slow targets and inflict Vulnerable." },
      { id: "rogue_dok", name: "Dance of Knives", category: "Utility / Mastery", maxRank: 15, resourceCost: 0, luckyHit: 20, tags: ["Mobility", "Channeled", "AoE"], beginnerTip: "Spin and move quickly to shred packs while on the move.", mechanicSummary: "Channels spinning blades while moving, fueled by movement charges." },
      { id: "rogue_shadow_step", name: "Shadow Step", category: "Utility / Mastery", maxRank: 15, resourceCost: 0, luckyHit: 25, tags: ["Mobility", "Unstoppable"], beginnerTip: "Instant teleport to a target and breaks crowd control.", mechanicSummary: "Teleports behind an enemy, grants Unstoppable, and deals damage." },
      { id: "rogue_death_trap", name: "Death Trap", category: "Ultimate", maxRank: 15, resourceCost: 0, luckyHit: 40, tags: ["Crowd Control", "AoE"], beginnerTip: "Pulls enemies inward before springing a heavy trap.", mechanicSummary: "Sets a trap that pulls enemies in and bursts for heavy damage." }
    ]
  },
  {
    id: "sorcerer",
    name: "Sorcerer",
    resource: "Mana",
    primaryStat: "Intelligence",
    mechanic: "Enchantment Slots",
    accent: "#3b82f6",
    skills: [
      { id: "sorc_bolt", name: "Fire Bolt", category: "Basic", maxRank: 15, resourceCost: 0, luckyHit: 40, tags: ["Burning", "Pyromancy"], beginnerTip: "Great starter spell and popular Enchantment for applying Burn.", mechanicSummary: "Fires a bolt that applies Burning damage over time." },
      { id: "sorc_hydra", name: "Hydra", category: "Utility / Mastery", maxRank: 15, resourceCost: 20, luckyHit: 10, tags: ["Conjuration", "AoE"], beginnerTip: "Summons heads that attack automatically while you dodge.", mechanicSummary: "Places a multi-headed conjuration that attacks nearby foes." },
      { id: "sorc_teleport", name: "Teleport", category: "Utility / Mastery", maxRank: 15, resourceCost: 0, luckyHit: 30, tags: ["Mobility", "Unstoppable"], beginnerTip: "Fast blink for repositioning and escaping danger.", mechanicSummary: "Instant short-range teleport with defensive/control perks." },
      { id: "sorc_inferno", name: "Inferno", category: "Ultimate", maxRank: 15, resourceCost: 0, luckyHit: 35, tags: ["Burning", "Crowd Control"], beginnerTip: "Sweeping fire beam that pulls enemies together and burns them.", mechanicSummary: "Sweeps a burning beam that pulls foes and applies heavy Burn." }
    ]
  },
  {
    id: "spiritborn",
    name: "Spiritborn",
    resource: "Vigor",
    primaryStat: "Dexterity",
    mechanic: "Spirit Hall",
    accent: "#f59e0b",
    skills: [
      { id: "sb_thrash", name: "Thrash", category: "Basic", maxRank: 15, resourceCost: 0, luckyHit: 30, tags: ["Mobility", "Jaguar"], beginnerTip: "Quick dash-claw attack that builds Vigor and speed.", mechanicSummary: "Lunging strikes that generate Vigor and build attack speed." },
      { id: "sb_tod", name: "Touch of Death", category: "Core", maxRank: 15, resourceCost: 30, luckyHit: 45, tags: ["Core", "Poison", "Centipede"], beginnerTip: "Applies strong poison that bursts and helps sustain.", mechanicSummary: "Inflicts Centipede poison that bursts on expiration or kill." },
      { id: "sb_scourge", name: "Scourge", category: "Utility / Mastery", maxRank: 15, resourceCost: 0, luckyHit: 20, tags: ["Fear", "Damage Reduction"], beginnerTip: "Fears nearby enemies and reduces incoming damage.", mechanicSummary: "Unleashes a spirit pulse that Fears foes and boosts defense." },
      { id: "sb_hunter", name: "The Hunter", category: "Ultimate", maxRank: 15, resourceCost: 0, luckyHit: 35, tags: ["Mobility", "Eagle"], beginnerTip: "Leaps onto a target in a wide strike.", mechanicSummary: "High-impact leap strike with Eagle mobility synergy." }
    ]
  },
  {
    id: "paladin",
    name: "Paladin",
    resource: "Faith",
    primaryStat: "Strength",
    mechanic: "Sacred Oaths",
    accent: "#eab308",
    skills: [
      { id: "pal_brandish", name: "Brandish", category: "Basic", maxRank: 15, resourceCost: 0, luckyHit: 40, tags: ["Holy", "AoE"], beginnerTip: "Sends out waves of light that generate Faith reliably.", mechanicSummary: "Sweeps waves of Holy energy that generate Faith." },
      { id: "pal_aura", name: "Fanaticism Aura", category: "Utility / Mastery", maxRank: 15, resourceCost: 0, luckyHit: 0, tags: ["Buff", "Aura"], beginnerTip: "Passive aura boost that empowers you and nearby allies.", mechanicSummary: "Projects an aura granting offensive/speed benefits." },
      { id: "pal_aegis", name: "Aegis", category: "Utility / Mastery", maxRank: 15, resourceCost: 0, luckyHit: 0, tags: ["Barrier", "Damage Reduction"], beginnerTip: "Protective shield skill for tough fights.", mechanicSummary: "Grants protective defense and block/barrier support." },
      { id: "pal_arbiter", name: "Arbiter of Justice", category: "Ultimate", maxRank: 15, resourceCost: 0, luckyHit: 30, tags: ["Holy", "Vulnerable", "Buff"], beginnerTip: "Transforms you into an empowered Arbiter with extra strikes.", mechanicSummary: "Ascends into Arbiter form with bonus strikes and Vulnerable support." }
    ]
  },
  {
    id: "warlock",
    name: "Warlock",
    resource: "Malice",
    primaryStat: "Intelligence",
    mechanic: "Demonic Pacts",
    accent: "#f43f5e",
    skills: [
      { id: "war_lash", name: "Hellfire Lash", category: "Basic", maxRank: 15, resourceCost: 0, luckyHit: 35, tags: ["Hellfire", "Crowd Control"], beginnerTip: "Pulls enemies in and builds Malice smoothly.", mechanicSummary: "Whips a Hellfire chain that pulls foes and builds Malice." },
      { id: "war_scream", name: "Blazing Scream", category: "Core", maxRank: 15, resourceCost: 30, luckyHit: 42, tags: ["Core", "Hellfire", "Burning"], beginnerTip: "Primary cone blast that melts packs and sets up burns.", mechanicSummary: "Blasts a cone of Hellfire that scorches enemies and scales ranks." },
      { id: "war_sigil", name: "Sigil of Subversion", category: "Utility / Mastery", maxRank: 15, resourceCost: 0, luckyHit: 25, tags: ["Vulnerable", "Buff"], beginnerTip: "Debuffs enemies and sets up bigger burst windows.", mechanicSummary: "Places a dark sigil empowering damage and enemy debuffs." },
      { id: "war_meta", name: "Metamorphosis", category: "Ultimate", maxRank: 15, resourceCost: 0, luckyHit: 30, tags: ["Hellfire", "Barrier", "Buff"], beginnerTip: "High-power demon form—pair with Barrier/sustain so it stays safe.", mechanicSummary: "Shifts into empowered demon form with heavy output." }
    ]
  }
];

const PRESETS: BuildPreset[] = [
  {
    id: "rogue_dok_starter",
    title: "Dance of Knives Speed Starter",
    classId: "rogue",
    tier: "Beginner Friendly",
    summary: "Fast, mobile setup using Puncture for Vulnerable and Dance of Knives to clear on the move.",
    levelingSteps: [
      { range: "1–15", focus: "Puncture + Shadow Step", tip: "Start with Puncture for smooth resource/Vulnerable and Shadow Step for mobility." },
      { range: "16–45", focus: "Max Dance of Knives", tip: "Keep moving while channeling so you stay agile and clear packs quickly." },
      { range: "46–70", focus: "Add Death Trap", tip: "Use Death Trap to group dense packs before spinning through them." }
    ],
    skillRanks: { rogue_puncture: 5, rogue_dok: 15, rogue_shadow_step: 5, rogue_death_trap: 5 },
    gearChecklist: [
      { slot: "Amulet", aspect: "Star Shards Aspect", dungeon: "Shadowed Plunge (Hawezar)", topStats: "Movement Speed, Crit Chance, Skill Ranks" },
      { slot: "Boots", aspect: "Ghostwalker Aspect", dungeon: "Broken Bulwark (Scosglen)", topStats: "Movement Speed, Dexterity, Max Life" },
      { slot: "Ring 1", aspect: "Aspect of the Umbral", dungeon: "Champion's Demise (Dry Steppes)", topStats: "Crit Chance, Crit Damage, Max Life" }
    ],
    paragonMilestones: [
      "Board 1: Grab key Dexterity nodes and glyph socket.",
      "Board 2: Path toward your primary Agility/mobility damage node.",
      "Keep Armor and Resistances topped off before pushing higher tiers."
    ],
    additiveBonus: 1420,
    multipliers: [
      { label: "Aspect Multiplier", value: 1.35 },
      { label: "Vulnerable Bonus", value: 1.2 },
      { label: "Ult / Synergy Bonus", value: 1.25 }
    ]
  },
  {
    id: "warlock_scream_starter",
    title: "Blazing Scream Hellfire Guide",
    classId: "warlock",
    tier: "Beginner Friendly",
    summary: "Pulls groups with Hellfire Lash and blasts them down with Blazing Scream.",
    levelingSteps: [
      { range: "1–15", focus: "Hellfire Lash + Blazing Scream", tip: "Group monsters with Lash, then hit them cleanly with Blazing Scream." },
      { range: "16–45", focus: "Rank up Blazing Scream", tip: "Prioritize your Core skill damage and resource sustain." },
      { range: "46–70", focus: "Sigil + Metamorphosis", tip: "Combine Sigil debuffs and Metamorphosis for elites and bosses." }
    ],
    skillRanks: { war_lash: 5, war_scream: 15, war_sigil: 5, war_meta: 5 },
    gearChecklist: [
      { slot: "Gloves", aspect: "Aspect of Accursed Touch", dungeon: "Maulwood (Fractured Peaks)", topStats: "Blazing Scream Ranks, Crit Chance, Crit Damage" },
      { slot: "Chest", aspect: "Aspect of Immolation", dungeon: "Caldera Gate (Fractured Peaks)", topStats: "Max Life, Intelligence, Armor" },
      { slot: "Amulet", aspect: "Sadistic / Hellfire Aspect", dungeon: "Mercy's Reach (Fractured Peaks)", topStats: "Skill Ranks, Crit Chance, Cooldown Reduction" }
    ],
    paragonMilestones: [
      "Board 1: Unlock core Intelligence and glyph socket.",
      "Board 2: Push Hellfire / Barrier synergy nodes.",
      "Balance Barrier/Life sustain with high-cost casts."
    ],
    additiveBonus: 1560,
    multipliers: [
      { label: "Hellfire Aspect", value: 1.4 },
      { label: "Burning / Debuff Synergy", value: 1.25 },
      { label: "Ultimate Window", value: 1.3 }
    ]
  },
  {
    id: "paladin_arbiter_starter",
    title: "Arbiter of Justice Crusader",
    classId: "paladin",
    tier: "Beginner Friendly",
    summary: "Steady, durable setup pairing Brandish, Fanaticism Aura, Aegis, and Arbiter of Justice.",
    levelingSteps: [
      { range: "1–15", focus: "Brandish + Fanaticism Aura", tip: "Clear cleanly with Brandish while keeping your Aura active." },
      { range: "16–45", focus: "Add Aegis", tip: "Use Aegis when taking heavy pressure or fighting tough elites." },
      { range: "46–70", focus: "Max Arbiter of Justice", tip: "Pop Arbiter of Justice for big engagements and faster clears." }
    ],
    skillRanks: { pal_brandish: 5, pal_aura: 8, pal_aegis: 5, pal_arbiter: 15 },
    gearChecklist: [
      { slot: "Chest", aspect: "Aspect of Interdiction", dungeon: "Bastion of Faith (Hawezar)", topStats: "Aura Ranks, Max Life, Armor" },
      { slot: "Amulet", aspect: "Aspect of Ascension", dungeon: "Cathedral of Light (Fractured Peaks)", topStats: "Cooldown Reduction, Crit Chance, Strength" },
      { slot: "Boots", aspect: "Arbiter Mobility Aspect", dungeon: "Sirocco Caverns (Kehjistan)", topStats: "Movement Speed, Strength, Resistances" }
    ],
    paragonMilestones: [
      "Board 1: Lock in Strength and first glyph.",
      "Board 2: Scale defense/block and Holy/Disciple damage.",
      "Stack Cooldown Reduction for smoother Arbiter uptime."
    ],
    additiveBonus: 1640,
    multipliers: [
      { label: "Arbiter Form Bonus", value: 1.45 },
      { label: "Vulnerable / Holy Synergy", value: 1.2 },
      { label: "Aura / Oath Scaling", value: 1.25 }
    ]
  }
];

export default function App() {
  const [selectedClassId, setSelectedClassId] = useState<ClassId>("rogue");
  const [mode, setMode] = useState<PlannerMode>("beginner");
  const [activePresetId, setActivePresetId] = useState<string>("rogue_dok_starter");
  const [level, setLevel] = useState<number>(35);
  const [skillRanks, setSkillRanks] = useState<Record<string, number>>(PRESETS[0].skillRanks);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [paragonPoints, setParagonPoints] = useState<number>(120);
  const [armorPct, setArmorPct] = useState<number>(85);
  const [resPct, setResPct] = useState<number>(70);

  const currentClass = useMemo(
    () => CLASSES.find((c) => c.id === selectedClassId) ?? CLASSES[0],
    [selectedClassId]
  );

  const activePreset = useMemo(
    () => PRESETS.find((p) => p.id === activePresetId && p.classId === selectedClassId) ?? PRESETS.find((p) => p.classId === selectedClassId),
    [activePresetId, selectedClassId]
  );

  const handleSelectPreset = (presetId: string) => {
    const preset = PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePresetId(preset.id);
    setSelectedClassId(preset.classId);
    setSkillRanks(preset.skillRanks);
  };

  const handleStartBlank = () => {
    setActivePresetId("");
    setSkillRanks({});
  };

  const adjustSkillRank = (skillId: string, maxRank: number, delta: number) => {
    setSkillRanks((prev) => {
      const nextVal = Math.max(0, Math.min(maxRank, (prev[skillId] ?? 0) + delta));
      return { ...prev, [skillId]: nextVal };
    });
  };

  const toggleCheck = (key: string) => {
    setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const buildCheck = useMemo(() => {
    const allocatedSkills = currentClass.skills.filter((s) => (skillRanks[s.id] ?? 0) > 0);
    const totalCost = allocatedSkills.reduce((sum, s) => sum + s.resourceCost, 0);
    const allTags = new Set<string>();
    allocatedSkills.forEach((s) => s.tags.forEach((t) => allTags.add(t)));

    const hasMobility = allTags.has("Mobility");
    const hasDefenseOrCC = allTags.has("Damage Reduction") || allTags.has("Barrier") || allTags.has("Crowd Control") || allTags.has("Buff");
    const synergies: string[] = [];
    if (allTags.has("Vulnerable")) synergies.push("Vulnerable setup active for bonus burst damage");
    if (allTags.has("Burning") || allTags.has("Hellfire")) synergies.push("Burn / Hellfire damage-over-time synergy");
    if (allTags.has("Mobility")) synergies.push("Mobility skill equipped for faster clearing & dodging");

    const warnings: string[] = [];
    if (allocatedSkills.length === 0) warnings.push("No skills ranked yet — pick at least one Basic and one Core/Damage skill.");
    if (totalCost >= 60) warnings.push("High combined resource cost — consider resource generation, cooldowns, or cost reduction.");
    if (!hasMobility) warnings.push("No Mobility tag selected — adding movement helps avoid hits.");
    if (!hasDefenseOrCC) warnings.push("No defensive or crowd-control skill selected yet.");

    const gearItems = activePreset?.gearChecklist ?? [];
    const checkedCount = gearItems.filter((_, idx) => checkedItems[`${currentClass.id}_gear_${idx}`]).length;
    const skillReadiness = Math.min(100, allocatedSkills.length * 25);
    const gearReadiness = gearItems.length > 0 ? Math.round((checkedCount / gearItems.length) * 100) : 50;
    const readiness = Math.round(skillReadiness * 0.6 + gearReadiness * 0.4);

    return {
      readiness,
      sustainLabel: totalCost >= 60 ? "Tight — Watch Resource" : "Healthy",
      defenseLabel: armorPct >= 80 && resPct >= 70 && hasDefenseOrCC ? "Solid" : armorPct >= 50 ? "Needs Tuning" : "Fragile",
      synergies,
      warnings
    };
  }, [currentClass, skillRanks, activePreset, checkedItems, armorPct, resPct]);

  const veteranTotalMultiplier = useMemo(() => {
    const mults = activePreset?.multipliers ?? [
      { label: "Base Synergy", value: 1.2 },
      { label: "Condition Bonus", value: 1.25 }
    ];
    return mults.reduce((acc, item) => acc * item.value, 1);
  }, [activePreset]);

  const currentLevelStep = useMemo(() => {
    const steps = activePreset?.levelingSteps;
    if (!steps || steps.length === 0) return null;
    if (level <= 15) return steps[0];
    if (level <= 45) return steps[1] ?? steps[0];
    return steps[steps.length - 1];
  }, [activePreset, level]);

  return (
    <div style={{ minHeight: "100vh", background: "#0b0f17", color: "#f1f5f9", fontFamily: "system-ui, -apple-system, sans-serif", padding: "16px" }}>
      <div style={{ maxWidth: "820px", margin: "0 auto" }}>
        {/* Header */}
        <header style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "12px", paddingBottom: "14px", borderBottom: "1px solid #1e293b" }}>
          <div>
            <h1 style={{ margin: 0, fontSize: "1.45rem", color: currentClass.accent }}>Sanctuary Forge</h1>
            <p style={{ margin: "2px 0 0", fontSize: "0.85rem", color: "#94a3b8" }}>Unofficial Diablo IV Build Companion</p>
          </div>

          {/* 3-Tier Mode Switcher */}
          <div style={{ display: "flex", background: "#111827", padding: "4px", borderRadius: "10px", border: "1px solid #1f2937" }}>
            {(["beginner", "intermediate", "veteran"] as PlannerMode[]).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                style={{
                  padding: "6px 12px",
                  borderRadius: "7px",
                  border: "none",
                  cursor: "pointer",
                  fontWeight: 600,
                  fontSize: "0.85rem",
                  textTransform: "capitalize",
                  background: mode === m ? currentClass.accent : "transparent",
                  color: mode === m ? "#ffffff" : "#94a3b8"
                }}
              >
                {m}
              </button>
            ))}
          </div>
        </header>

        {/* Class & Preset Controls */}
        <section style={{ marginTop: "14px", display: "grid", gap: "10px" }}>
          <div style={{ display: "flex", gap: "6px", overflowX: "auto", paddingBottom: "4px" }}>
            {CLASSES.map((cls) => {
              const active = cls.id === selectedClassId;
              return (
                <button
                  key={cls.id}
                  onClick={() => setSelectedClassId(cls.id)}
                  style={{
                    padding: "8px 12px",
                    borderRadius: "8px",
                    border: active ? `1px solid ${cls.accent}` : "1px solid #1e293b",
                    background: active ? "#172033" : "#111827",
                    color: active ? "#ffffff" : "#cbd5e1",
                    fontWeight: active ? 700 : 500,
                    fontSize: "0.85rem",
                    whiteSpace: "nowrap",
                    cursor: "pointer"
                  }}
                >
                  {cls.name}
                </button>
              );
            })}
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", justifyContent: "space-between", background: "#111827", padding: "10px 12px", borderRadius: "10px", border: "1px solid #1e293b" }}>
            <div style={{ fontSize: "0.85rem" }}>
              <strong>{currentClass.name}</strong> · Resource: <span style={{ color: "#e2e8f0" }}>{currentClass.resource}</span> · Primary: <span style={{ color: "#e2e8f0" }}>{currentClass.primaryStat}</span> · Mechanic: <span style={{ color: "#e2e8f0" }}>{currentClass.mechanic}</span>
            </div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <select
                value={activePresetId}
                onChange={(e) => handleSelectPreset(e.target.value)}
                style={{ background: "#0b0f17", color: "#f1f5f9", border: "1px solid #334155", borderRadius: "6px", padding: "6px 8px", fontSize: "0.85rem" }}
              >
                <option value="" disabled>Load Preset Guide...</option>
                {PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>{p.title}</option>
                ))}
              </select>
              {mode === "intermediate" && (
                <button
                  onClick={handleStartBlank}
                  style={{ background: "#1e293b", color: "#f8fafc", border: "1px solid #334155", borderRadius: "6px", padding: "6px 10px", fontSize: "0.82rem", cursor: "pointer" }}
                >
                  Start Blank
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Mode-Specific Summary Banner */}
        <section style={{ marginTop: "14px", background: "#111827", border: "1px solid #1e293b", borderRadius: "12px", padding: "14px" }}>
          {mode === "beginner" && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                <h2 style={{ margin: 0, fontSize: "1.05rem" }}>Beginner Guide: {activePreset?.title ?? `${currentClass.name} Starter`}</h2>
                <span style={{ fontSize: "0.78rem", padding: "3px 8px", borderRadius: "999px", background: "#1e293b", color: "#93c5fd" }}>{activePreset?.tier ?? "Guided"}</span>
              </div>
              <p style={{ margin: "6px 0 12px", fontSize: "0.9rem", color: "#cbd5e1" }}>
                {activePreset?.summary ?? `Follow step-by-step leveling and aspect targets for ${currentClass.name}.`}
              </p>
              <label style={{ display: "block", fontSize: "0.85rem", marginBottom: "6px" }}>
                Character Level: <strong>{level}</strong> / 70
              </label>
              <input
                type="range"
                min={1}
                max={70}
                value={level}
                onChange={(e) => setLevel(Number(e.target.value))}
                style={{ width: "100%", accentColor: currentClass.accent }}
              />
              {currentLevelStep && (
                <div style={{ marginTop: "10px", padding: "10px", borderRadius: "8px", background: "#0b0f17", borderLeft: `3px solid ${currentClass.accent}` }}>
                  <div style={{ fontSize: "0.85rem", fontWeight: 700 }}>Level {currentLevelStep.range}: {currentLevelStep.focus}</div>
                  <div style={{ fontSize: "0.85rem", color: "#cbd5e1", marginTop: "4px" }}>{currentLevelStep.tip}</div>
                </div>
              )}
            </div>
          )}

          {mode === "intermediate" && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                <h2 style={{ margin: 0, fontSize: "1.05rem" }}>Intermediate Builder & Readiness Check</h2>
                <span style={{ fontSize: "0.85rem", fontWeight: 700, color: currentClass.accent }}>Readiness: {buildCheck.readiness}%</span>
              </div>
              <div style={{ height: "8px", background: "#0b0f17", borderRadius: "999px", overflow: "hidden", margin: "8px 0 12px" }}>
                <div style={{ width: `${buildCheck.readiness}%`, height: "100%", background: currentClass.accent, transition: "width 0.2s ease" }} />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "8px", fontSize: "0.85rem" }}>
                <div style={{ background: "#0b0f17", padding: "10px", borderRadius: "8px" }}>
                  <div style={{ color: "#94a3b8" }}>{currentClass.resource} Sustain</div>
                  <div style={{ fontWeight: 700, marginTop: "2px" }}>{buildCheck.sustainLabel}</div>
                </div>
                <div style={{ background: "#0b0f17", padding: "10px", borderRadius: "8px" }}>
                  <div style={{ color: "#94a3b8" }}>Defense Check</div>
                  <div style={{ fontWeight: 700, marginTop: "2px" }}>{buildCheck.defenseLabel}</div>
                </div>
                <div style={{ background: "#0b0f17", padding: "10px", borderRadius: "8px" }}>
                  <div style={{ color: "#94a3b8" }}>Synergies Found</div>
                  <div style={{ fontWeight: 700, marginTop: "2px" }}>{buildCheck.synergies.length}</div>
                </div>
              </div>

              {buildCheck.synergies.length > 0 && (
                <ul style={{ margin: "10px 0 0", paddingLeft: "18px", fontSize: "0.84rem", color: "#86efac" }}>
                  {buildCheck.synergies.map((s) => <li key={s}>{s}</li>)}
                </ul>
              )}
              {buildCheck.warnings.length > 0 && (
                <ul style={{ margin: "8px 0 0", paddingLeft: "18px", fontSize: "0.84rem", color: "#fcd34d" }}>
                  {buildCheck.warnings.map((w) => <li key={w}>{w}</li>)}
                </ul>
              )}
            </div>
          )}

          {mode === "veteran" && (
            <div>
              <h2 style={{ margin: 0, fontSize: "1.05rem" }}>Veteran Theorycraft & Scaling</h2>
              <p style={{ margin: "6px 0 10px", fontSize: "0.86rem", color: "#cbd5e1" }}>
                Additive `[+]` pools stack together, while separate `[x]` multipliers multiply against each other.
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: "8px", fontSize: "0.85rem" }}>
                <div style={{ background: "#0b0f17", padding: "10px", borderRadius: "8px" }}>
                  <div style={{ color: "#94a3b8" }}>Additive Pool [+]</div>
                  <div style={{ fontWeight: 700, fontSize: "1rem", marginTop: "2px" }}>+{activePreset?.additiveBonus ?? 1200}%</div>
                </div>
                <div style={{ background: "#0b0f17", padding: "10px", borderRadius: "8px" }}>
                  <div style={{ color: "#94a3b8" }}>Combined [x] Factor</div>
                  <div style={{ fontWeight: 700, fontSize: "1rem", marginTop: "2px", color: currentClass.accent }}>{veteranTotalMultiplier.toFixed(2)}x</div>
                </div>
                <div style={{ background: "#0b0f17", padding: "10px", borderRadius: "8px" }}>
                  <div style={{ color: "#94a3b8" }}>Paragon Points</div>
                  <div style={{ fontWeight: 700, fontSize: "1rem", marginTop: "2px" }}>{paragonPoints} / 300</div>
                </div>
              </div>

              <div style={{ marginTop: "10px", display: "grid", gap: "8px", fontSize: "0.84rem" }}>
                <label>
                  Paragon Allocation: <strong>{paragonPoints}</strong> / 300
                  <input type="range" min={0} max={300} value={paragonPoints} onChange={(e) => setParagonPoints(Number(e.target.value))} style={{ width: "100%", accentColor: currentClass.accent }} />
                </label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                  <label>
                    Armor Cap %: <strong>{armorPct}%</strong>
                    <input type="range" min={0} max={100} value={armorPct} onChange={(e) => setArmorPct(Number(e.target.value))} style={{ width: "100%", accentColor: currentClass.accent }} />
                  </label>
                  <label>
                    Resist Cap %: <strong>{resPct}%</strong>
                    <input type="range" min={0} max={85} value={resPct} onChange={(e) => setResPct(Number(e.target.value))} style={{ width: "100%", accentColor: currentClass.accent }} />
                  </label>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Skills Section */}
        <section style={{ marginTop: "14px", background: "#111827", border: "1px solid #1e293b", borderRadius: "12px", padding: "14px" }}>
          <h2 style={{ margin: "0 0 10px", fontSize: "1.05rem" }}>Skills</h2>
          <div style={{ display: "grid", gap: "8px" }}>
            {currentClass.skills.map((skill) => {
              const rank = skillRanks[skill.id] ?? 0;
              return (
                <div key={skill.id} style={{ background: "#0b0f17", border: "1px solid #1e293b", borderRadius: "10px", padding: "10px 12px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px" }}>
                      <strong>{skill.name}</strong>
                      <span style={{ fontSize: "0.75rem", color: "#94a3b8" }}>({skill.category})</span>
                      {mode === "veteran" && (
                        <span style={{ fontSize: "0.75rem", color: "#cbd5e1" }}>
                          · Cost: {skill.resourceCost} · LH: {skill.luckyHit}%
                        </span>
                      )}
                    </div>
                    <p style={{ margin: "4px 0 0", fontSize: "0.84rem", color: "#cbd5e1" }}>
                      {mode === "beginner" ? skill.beginnerTip : skill.mechanicSummary}
                    </p>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <button
                      onClick={() => adjustSkillRank(skill.id, skill.maxRank, -1)}
                      style={{ width: "30px", height: "30px", borderRadius: "6px", border: "1px solid #334155", background: "#111827", color: "#fff", cursor: "pointer" }}
                    >
                      -
                    </button>
                    <span style={{ minWidth: "42px", textAlign: "center", fontWeight: 700, fontSize: "0.9rem" }}>
                      {rank}/{skill.maxRank}
                    </span>
                    <button
                      onClick={() => adjustSkillRank(skill.id, skill.maxRank, 1)}
                      style={{ width: "30px", height: "30px", borderRadius: "6px", border: "1px solid #334155", background: "#111827", color: "#fff", cursor: "pointer" }}
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Aspects & Gear Checklist */}
        {activePreset && (
          <section style={{ marginTop: "14px", background: "#111827", border: "1px solid #1e293b", borderRadius: "12px", padding: "14px" }}>
            <h2 style={{ margin: "0 0 10px", fontSize: "1.05rem" }}>Key Aspects & Gear Targets</h2>
            <div style={{ display: "grid", gap: "8px" }}>
              {activePreset.gearChecklist.map((item, idx) => {
                const checkKey = `${currentClass.id}_gear_${idx}`;
                const isChecked = !!checkedItems[checkKey];
                return (
                  <div key={checkKey} style={{ background: "#0b0f17", border: "1px solid #1e293b", borderRadius: "10px", padding: "10px 12px", display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "10px" }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>{item.slot}: {item.aspect}</div>
                      <div style={{ fontSize: "0.82rem", color: "#94a3b8", marginTop: "2px" }}>Codex: {item.dungeon}</div>
                      <div style={{ fontSize: "0.84rem", color: "#cbd5e1", marginTop: "4px" }}>
                        {mode === "veteran" ? `Priority & Tempering: ${item.topStats}` : `Top Stats: ${item.topStats}`}
                      </div>
                    </div>
                    {mode !== "beginner" && (
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleCheck(checkKey)}
                        aria-label={`Mark ${item.slot} complete`}
                        style={{ width: "18px", height: "18px", accentColor: currentClass.accent, cursor: "pointer", marginTop: "2px" }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Required Legal Footer */}
        <footer style={{ marginTop: "20px", paddingTop: "12px", borderTop: "1px solid #1e293b", fontSize: "0.75rem", color: "#94a3b8", lineHeight: 1.45 }}>
          Diablo IV and Blizzard Entertainment are trademarks or registered trademarks of Blizzard Entertainment, Inc. in the U.S. and/or other countries. Sanctuary Forge is an independent fan project and is not affiliated with or endorsed by Blizzard Entertainment.
        </footer>
      </div>
    </div>
  );
}
