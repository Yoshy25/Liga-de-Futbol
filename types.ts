export interface TeamStats {
  id: string;
  name: string;
  pj: number; // Partidos jugados
  v: number;  // Victorias
  e: number;  // Empates
  d: number;  // Derrotas
  gf: number; // Goles a favor
  gc: number; // Goles en contra
  pts: number; // Puntos
}

export interface Match {
  id: string;
  player1: string;
  player2: string;
  score1: number | null;
  score2: number | null;
  played: boolean;
}

export interface Group {
  name: string;
  teams: TeamStats[];
  matches: Match[];
}

export interface PlayoffMatch {
  id: number;
  nextMatchId: number | null;
  participants: Array<{
    name: string | null;
    score: number | null;
  }>;
  round: 'roundOf16' | 'quarterFinals' | 'semiFinals' | 'final';
  winner: string | null;
}

export interface TournamentData {
  groups: Group[];
  playoffs: {
    roundOf16: PlayoffMatch[];
    quarterFinals: PlayoffMatch[];
    semiFinals: PlayoffMatch[];
    final: PlayoffMatch[];
    champion: string | null;
  };
  countdownDeadline: string | null;
}

export enum AppView {
  GROUPS = 'groups',
  FIXTURES = 'fixtures',
  PLAYOFFS = 'playoffs'
}