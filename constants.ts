
import { Group, TeamStats, TournamentData } from './types';

export const PLAYERS = [
  "Sebastian Muñoz", "Nico Chala", "Felipe Flores", "Ignacio Mnztr", 
  "Marcos Arriagada", "Franklin Serrano", "Bastian Carabantes", "Nando Gomez",
  "Patricio Garcia", "Claudio Arias", "Jonathan Cohen", "Javier Cancino",
  "Matias Palacios", "Cristian Hidalgo", "Daycel", "Alex Alvezz",
  "Mauricio Ibarra", "Leo Nuñez", "Nelson Aquino", "Emanuel Sandoval",
  "Nico Machada", "Sebastian Donatti", "Lucas Sanchez", "Dylan Mendoza",
  "Richard Fuentes"
];

const shuffleArray = <T,>(array: T[]): T[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

export const createInitialTournamentData = (): TournamentData => {
  const shuffledPlayers = shuffleArray(PLAYERS);

  const createGroup = (name: string, players: string[]): Group => {
    const teams: TeamStats[] = players.map(p => ({
      id: p,
      name: p,
      pj: 0, v: 0, e: 0, d: 0, gf: 0, gc: 0, pts: 0
    }));
    return { name, teams, matches: [] };
  };

  const groups: Group[] = [
    createGroup("Grupo A", shuffledPlayers.slice(0, 6)),
    createGroup("Grupo B", shuffledPlayers.slice(6, 12)),
    createGroup("Grupo C", shuffledPlayers.slice(12, 18)),
    createGroup("Grupo D", shuffledPlayers.slice(18, 25)),
  ];

  return {
    groups,
    playoffs: {
      roundOf16: Array.from({ length: 8 }, (_, i) => ({ id: i + 1, nextMatchId: Math.floor(i / 2) + 9, participants: [{name: null, score: null}, {name: null, score: null}], round: 'roundOf16', winner: null })),
      quarterFinals: Array.from({ length: 4 }, (_, i) => ({ id: i + 9, nextMatchId: Math.floor(i / 2) + 13, participants: [{name: null, score: null}, {name: null, score: null}], round: 'quarterFinals', winner: null })),
      semiFinals: Array.from({ length: 2 }, (_, i) => ({ id: i + 13, nextMatchId: 15, participants: [{name: null, score: null}, {name: null, score: null}], round: 'semiFinals', winner: null })),
      final: [{ id: 15, nextMatchId: null, participants: [{name: null, score: null}, {name: null, score: null}], round: 'final', winner: null }],
      champion: null,
    },
    countdownDeadline: null,
  };
};
