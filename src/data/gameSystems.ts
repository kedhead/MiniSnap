// src/data/gameSystems.ts
// Game system definitions and faction lists

export const GAME_SYSTEMS = [
  'All',
  'Warhammer 40K',
  'Age of Sigmar',
  'Kill Team',
  'Warcry',
  'Horus Heresy',
  'Star Wars: Legion',
  'Star Wars: Shatterpoint',
  'Marvel Crisis Protocol',
  'D&D / RPG Minis',
  'Infinity',
  'Bolt Action',
  'Malifaux',
  'A Song of Ice & Fire',
  'Conquest',
  'Board Game',
  'Other',
] as const;

export const FACTIONS_40K = [
  'Necrons',
  'Space Marines',
  'Blood Angels',
  'Dark Angels',
  'Space Wolves',
  'Black Templars',
  'Deathwatch',
  'Grey Knights',
  'Chaos Space Marines',
  'Death Guard',
  'Thousand Sons',
  'World Eaters',
  'Chaos Daemons',
  'Chaos Knights',
  'Orks',
  'Aeldari',
  'Drukhari',
  'Harlequins',
  'Tyranids',
  'Genestealer Cults',
  "T'au Empire",
  'Adeptus Custodes',
  'Adepta Sororitas',
  'Astra Militarum',
  'Imperial Knights',
  'Adeptus Mechanicus',
  'Leagues of Votann',
  'Agents of the Imperium',
] as const;

export const FACTIONS_AOS = [
  'Stormcast Eternals',
  'Cities of Sigmar',
  'Fyreslayers',
  'Kharadron Overlords',
  'Lumineth Realm-lords',
  'Idoneth Deepkin',
  'Sylvaneth',
  'Seraphon',
  'Daughters of Khaine',
  'Blades of Khorne',
  'Disciples of Tzeentch',
  'Maggotkin of Nurgle',
  'Hedonites of Slaanesh',
  'Skaven',
  'Soulblight Gravelords',
  'Ossiarch Bonereapers',
  'Nighthaunt',
  'Flesh-eater Courts',
  'Orruk Warclans',
  'Gloomspite Gitz',
  'Ogor Mawtribes',
  'Sons of Behemat',
  'Slaves to Darkness',
] as const;

export const QUICK_TAGS = [
  'WIP',
  'Finished',
  'Basecoat',
  'Highlights',
  'Basing',
  'NMM',
  'OSL',
  'Contrast',
  'Drybrushed',
  'Wet Blending',
  'Kitbash',
  'Conversion',
  'Competition',
  'Speed Paint',
  'Display',
  'Tabletop Ready',
  'Commission',
  'First Mini',
] as const;

export function getFactionsForSystem(system: string): readonly string[] {
  switch (system) {
    case 'Warhammer 40K':
    case 'Kill Team':
      return FACTIONS_40K;
    case 'Age of Sigmar':
    case 'Warcry':
      return FACTIONS_AOS;
    default:
      return [];
  }
}
