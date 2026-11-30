// Generated from the competition selector of
// https://www.ffvbbeach.org/ffvbapp/resu/planning_volley.php (season 2026/2027).
// AALNV (professional leagues) is not in that selector but is served by the same pages.

export type EntityLevel = 'pro' | 'national' | 'para' | 'ligue' | 'comite';

export interface Entity {
  code: string;
  name: string;
  level: EntityLevel;
  /** Short label such as "CD75". */
  short?: string;
  /** Ligue code for a comité. */
  parent?: string;
}

export const ENTITIES: Entity[] = [
  { code: 'AALNV', name: 'Ligues professionnelles (LNV)', level: 'pro' },
  { code: 'ABCCS', name: 'Championnats nationaux seniors', level: 'national' },
  { code: 'ACJEUNES', name: 'Coupes de France jeunes', level: 'national' },
  { code: 'AVETE', name: 'Coupe de France Masters', level: 'national' },
  { code: 'AVBEACH', name: 'Coupes de France de beach-volley', level: 'national' },
  { code: 'ADPV', name: 'Para-volley : volley sourd', level: 'para' },
  { code: 'ADPVA', name: 'Para-volley : volley assis', level: 'para' },
  { code: 'ACOMPETL', name: "Coupe de France Compet'Lib", level: 'national' },
  { code: 'LIPL', name: 'Pays de la Loire', level: 'ligue' },
  { code: 'PTPL44', name: 'Loire-Atlantique', level: 'comite', short: 'CD44', parent: 'LIPL' },
  { code: 'PTPL49', name: 'Maine-et-Loire', level: 'comite', short: 'CD49', parent: 'LIPL' },
  { code: 'PTPL53', name: 'Mayenne', level: 'comite', short: 'CD53', parent: 'LIPL' },
  { code: 'PTPL72', name: 'Sarthe', level: 'comite', short: 'CD72', parent: 'LIPL' },
  { code: 'PTPL85', name: 'Vendée', level: 'comite', short: 'CD85', parent: 'LIPL' },
  { code: 'LIBOUR', name: 'Bourgogne-Franche-Comté', level: 'ligue' },
  { code: 'PTBO21', name: "Côte-d'Or", level: 'comite', short: 'CD21', parent: 'LIBOUR' },
  { code: 'PTBO71', name: 'Saône-et-Loire', level: 'comite', short: 'CD71', parent: 'LIBOUR' },
  { code: 'PTBO89', name: 'Yonne', level: 'comite', short: 'CD89', parent: 'LIBOUR' },
  { code: 'LIBR', name: 'Bretagne', level: 'ligue' },
  { code: 'PTBR22', name: "Côtes-d'Armor", level: 'comite', short: 'CD22', parent: 'LIBR' },
  { code: 'PTBR29', name: 'Finistère', level: 'comite', short: 'CD29', parent: 'LIBR' },
  { code: 'PTBR35', name: 'Ille-et-Vilaine', level: 'comite', short: 'CD35', parent: 'LIBR' },
  { code: 'PTBR56', name: 'Morbihan', level: 'comite', short: 'CD56', parent: 'LIBR' },
  { code: 'LICE', name: 'Centre-Val de Loire', level: 'ligue' },
  { code: 'PTCE28', name: 'Eure-et-Loir', level: 'comite', short: 'CD28', parent: 'LICE' },
  { code: 'PTCE37', name: 'Indre-et-Loire', level: 'comite', short: 'CD37', parent: 'LICE' },
  { code: 'PTCE41', name: 'Loir-et-Cher', level: 'comite', short: 'CD41', parent: 'LICE' },
  { code: 'PTCE45', name: 'Loiret', level: 'comite', short: 'CD45', parent: 'LICE' },
  { code: 'LICA', name: "Provence-Alpes-Côte d'Azur", level: 'ligue' },
  { code: 'PTPR04', name: 'Alpes-de-Haute-Provence et Hautes-Alpes', level: 'comite', short: 'CD04', parent: 'LICA' },
  { code: 'PTCA06', name: 'Alpes-Maritimes', level: 'comite', short: 'CD06', parent: 'LICA' },
  { code: 'PTPR13', name: 'Bouches-du-Rhône', level: 'comite', short: 'CD13', parent: 'LICA' },
  { code: 'PTCA83', name: 'Var', level: 'comite', short: 'CD83', parent: 'LICA' },
  { code: 'PTPR84', name: 'Vaucluse', level: 'comite', short: 'CD84', parent: 'LICA' },
  { code: 'LIRA', name: 'Auvergne-Rhône-Alpes', level: 'ligue' },
  { code: 'PTRA01', name: 'Ain', level: 'comite', short: 'CD01', parent: 'LIRA' },
  { code: 'PTAU15', name: 'Cantal', level: 'comite', short: 'CD15', parent: 'LIRA' },
  { code: 'PTRA26', name: 'Drôme-Ardèche', level: 'comite', short: 'CD26', parent: 'LIRA' },
  { code: 'PTRA38', name: 'Isère', level: 'comite', short: 'CD38', parent: 'LIRA' },
  { code: 'PTRA42', name: 'Loire', level: 'comite', short: 'CD42', parent: 'LIRA' },
  { code: 'PTAU43', name: 'Haute-Loire', level: 'comite', short: 'CD43', parent: 'LIRA' },
  { code: 'PTAU63', name: 'Puy-de-Dôme', level: 'comite', short: 'CD63', parent: 'LIRA' },
  { code: 'PTRA69', name: 'Rhône Métropole de Lyon', level: 'comite', short: 'CD69', parent: 'LIRA' },
  { code: 'PTRA73', name: 'Savoie/Haute-Savoie', level: 'comite', short: 'CD73', parent: 'LIRA' },
  { code: 'LIFL', name: 'Hauts-de-France', level: 'ligue' },
  { code: 'PTPI02', name: 'Aisne', level: 'comite', short: 'CD02', parent: 'LIFL' },
  { code: 'PTFL59', name: 'Nord', level: 'comite', short: 'CD59', parent: 'LIFL' },
  { code: 'PTPI60', name: 'Oise', level: 'comite', short: 'CD60', parent: 'LIFL' },
  { code: 'PTFL62', name: 'Pas-de-Calais', level: 'comite', short: 'CD62', parent: 'LIFL' },
  { code: 'PTPI80', name: 'Somme', level: 'comite', short: 'CD80', parent: 'LIFL' },
  { code: 'LIAQ', name: 'Nouvelle-Aquitaine', level: 'ligue' },
  { code: 'PTPO16', name: 'Charente', level: 'comite', short: 'CD16', parent: 'LIAQ' },
  { code: 'PTPO17', name: 'Charente-Maritime', level: 'comite', short: 'CD17', parent: 'LIAQ' },
  { code: 'PTAQ24', name: 'Dordogne', level: 'comite', short: 'CD24', parent: 'LIAQ' },
  { code: 'PTAQ33', name: 'Gironde', level: 'comite', short: 'CD33', parent: 'LIAQ' },
  { code: 'PTAQ40', name: 'Landes', level: 'comite', short: 'CD40', parent: 'LIAQ' },
  { code: 'PTAQ64', name: 'Pyrénées-Atlantiques', level: 'comite', short: 'CD64', parent: 'LIAQ' },
  { code: 'PTPO79', name: 'Deux-Sèvres', level: 'comite', short: 'CD79', parent: 'LIAQ' },
  { code: 'PTPO86', name: 'Vienne', level: 'comite', short: 'CD86', parent: 'LIAQ' },
  { code: 'LIIDF', name: 'Île-de-France', level: 'ligue' },
  { code: 'PTIDF75', name: 'Seine Paris', level: 'comite', short: 'CD75', parent: 'LIIDF' },
  { code: 'PTIDF77', name: 'Seine-et-Marne', level: 'comite', short: 'CD77', parent: 'LIIDF' },
  { code: 'PTIDF78', name: 'Yvelines', level: 'comite', short: 'CD78', parent: 'LIIDF' },
  { code: 'PTIDF91', name: 'Essonne', level: 'comite', short: 'CD91', parent: 'LIIDF' },
  { code: 'PTIDF92', name: 'Hauts-de-Seine', level: 'comite', short: 'CD92', parent: 'LIIDF' },
  { code: 'PTIDF93', name: 'Seine Saint-Denis', level: 'comite', short: 'CD93', parent: 'LIIDF' },
  { code: 'PTIDF94', name: 'Val de Marne', level: 'comite', short: 'CD94', parent: 'LIIDF' },
  { code: 'PTIDF95', name: "Val d'Oise", level: 'comite', short: 'CD95', parent: 'LIIDF' },
  { code: 'LILR', name: 'Occitanie', level: 'ligue' },
  { code: 'PTLR11', name: 'Aude', level: 'comite', short: 'CD11', parent: 'LILR' },
  { code: 'PTLR30', name: 'Gard', level: 'comite', short: 'CD30', parent: 'LILR' },
  { code: 'PTMP31', name: 'Haute-Garonne', level: 'comite', short: 'CD31', parent: 'LILR' },
  { code: 'PTLR34', name: 'Hérault', level: 'comite', short: 'CD34', parent: 'LILR' },
  { code: 'PTMP65', name: 'Hautes-Pyrénées', level: 'comite', short: 'CD65', parent: 'LILR' },
  { code: 'PTLR66', name: 'Pyrénées-Orientales', level: 'comite', short: 'CD66', parent: 'LILR' },
  { code: 'PTMP81', name: 'Tarn', level: 'comite', short: 'CD81', parent: 'LILR' },
  { code: 'PTMP82', name: 'Tarn-et-Garonne', level: 'comite', short: 'CD82', parent: 'LILR' },
  { code: 'LILO', name: 'Grand Est', level: 'ligue' },
  { code: 'PTLO52', name: 'Haute-Marne', level: 'comite', short: 'CD52', parent: 'LILO' },
  { code: 'PTLO54', name: 'Meurthe-et-Moselle', level: 'comite', short: 'CD54', parent: 'LILO' },
  { code: 'PTLO57', name: 'Moselle', level: 'comite', short: 'CD57', parent: 'LILO' },
  { code: 'PTAL67', name: 'Bas-Rhin', level: 'comite', short: 'CD67', parent: 'LILO' },
  { code: 'PTAL68', name: 'Haut-Rhin', level: 'comite', short: 'CD68', parent: 'LILO' },
  { code: 'PTLO88', name: 'Vosges', level: 'comite', short: 'CD88', parent: 'LILO' },
  { code: 'LILBNV', name: 'Normandie', level: 'ligue' },
  { code: 'PTLB14', name: 'Calvados', level: 'comite', short: 'CD14', parent: 'LILBNV' },
  { code: 'PTLH27', name: 'Eure', level: 'comite', short: 'CD27', parent: 'LILBNV' },
  { code: 'PTLB50', name: 'Manche', level: 'comite', short: 'CD50', parent: 'LILBNV' },
  { code: 'PTLH76', name: 'Seine-Maritime', level: 'comite', short: 'CD76', parent: 'LILBNV' },
  { code: 'LIGU', name: 'Guadeloupe', level: 'ligue' },
  { code: 'LIMART', name: 'Martinique', level: 'ligue' },
  { code: 'LIGY', name: 'Guyane', level: 'ligue' },
  { code: 'LIRE', name: 'La Réunion', level: 'ligue' },
  { code: 'LINC', name: 'Nouvelle-Calédonie', level: 'ligue' },
  { code: 'LIWAFU', name: 'Wallis-et-Futuna', level: 'ligue' },
  { code: 'LICO', name: 'Corse', level: 'ligue' },
  { code: 'LIMY', name: 'Mayotte', level: 'ligue' },
  { code: 'LITAH', name: 'Tahiti', level: 'ligue' },
  { code: 'LIFFVB', name: 'FFvolley', level: 'ligue' },
  { code: 'LISPM', name: 'Saint-Pierre-et-Miquelon', level: 'ligue' },
  { code: 'LIIDN', name: 'Îles du Nord', level: 'ligue' },
];

const BY_CODE = new Map(ENTITIES.map((e) => [e.code, e]));

export function entityByCode(code: string): Entity | undefined {
  return BY_CODE.get(code);
}

export function comitesOf(ligue: string): Entity[] {
  return ENTITIES.filter((e) => e.parent === ligue);
}

export function entityLabel(code: string): string {
  const e = BY_CODE.get(code);
  if (!e) return code;
  if (e.level === 'comite') return `${e.short ?? ''} ${e.name}`.trim();
  if (e.level === 'ligue') return `Ligue ${e.name}`;
  return e.name;
}
