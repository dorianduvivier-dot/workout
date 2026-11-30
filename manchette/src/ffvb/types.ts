/** Where a poule (or a group of a multi-poule "tour") lives on the FFVB site. */
export interface PouleRef {
  saison: string;
  codent: string;
  /** Poule code, e.g. "PFA". Empty when the page is a division tour. */
  poule: string;
  division?: string;
  tour?: string;
}

export interface Standing {
  rank: number;
  team: string;
  points: number;
  played: number;
  won: number;
  lost: number;
  forfeits: number;
  setsFor: number;
  setsAgainst: number;
  /** "2.857", "MAX"... as printed by the site. */
  setRatio: string;
  pointsFor: number;
  pointsAgainst: number;
  pointRatio: string;
  /** Wins/losses per final score: { "3-0": 4, "3-2": 2, ... } */
  breakdown: Record<string, number>;
  /** Index of the team inside its poule on the FFVB site (`equipe=`). */
  teamIndex?: string;
  /** Poule code the team belongs to (useful inside tours). */
  poule?: string;
  /** FFVB club number (`cnclub=`). */
  club?: string;
  website?: string;
}

export interface Match {
  code: string;
  /** ISO date "2026-11-28", or "" when unknown. */
  date: string;
  /** "19:30", or "" when not set. */
  time: string;
  home: string;
  away: string;
  played: boolean;
  scoreHome?: number;
  scoreAway?: number;
  winner?: 'home' | 'away' | null;
  /** ["25:19", "25:6", "26:24"] from the home team's point of view. */
  sets: string[];
  /** Total points "76-49". */
  totalPoints?: string;
  venue?: string;
  referees?: string;
  /** Electronic score sheet (PDF), when available. */
  scoresheetUrl?: string;
  codent?: string;
  /** Poule code, when it can be inferred. */
  poule?: string;
  /** Round name, e.g. "Journée 07". */
  round?: string;
}

export interface Round {
  name: string;
  matches: Match[];
}

export interface PouleGroup {
  /** Group name inside a tour ("Ligue or"), or undefined for a plain poule. */
  name?: string;
  poule?: string;
  columns: string[];
  standings: Standing[];
  rounds: Round[];
}

export interface PoulePage {
  title: string;
  groups: PouleGroup[];
}

export interface MenuItem {
  label: string;
  /** Code printed before the label ("PFA"), when any. */
  code?: string;
  ref: PouleRef;
}

export interface MenuGroup {
  name: string;
  items: MenuItem[];
}

export interface EntityHome {
  title: string;
  groups: MenuGroup[];
  website?: string;
  email?: string;
}

export interface PlanningSection {
  title: string;
  /** "NAT", "REG", "DEP", "JEU"... on club pages. */
  level?: string;
  ref?: PouleRef;
  /** Link to an external competition page (e.g. LNV). */
  externalUrl?: string;
  matches: Match[];
}

export interface PlanningPage {
  title: string;
  /** ISO dates of the displayed week. */
  from: string;
  to: string;
  /** Opaque week reference used for previous/next navigation. */
  weekRef?: string;
  sections: PlanningSection[];
}
