import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { createInitialTournamentData } from './constants';
import { TournamentData, AppView, Group, Match, TeamStats, PlayoffMatch } from './types';
import GroupTable from './components/GroupTable';
import CountdownTimer from './components/CountdownTimer';
import Fixtures from './components/Fixtures';
import { TrophyIcon } from './components/TrophyIcon';
import PlayoffBracket from './components/PlayoffBracket';

const APP_TITLE = "Liga Interna Total 90-Tridente Score Match";
const LOCAL_STORAGE_KEY = 'total90-tridente-league';

// Custom hook for localStorage
function useLocalStorage(key: string, initialValue: any) {
  const [storedValue, setStoredValue] = useState(() => {
    if (typeof window === "undefined") {
      return initialValue;
    }
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error("Error reading from localStorage", error);
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      const valueToStore = typeof storedValue === "function" ? storedValue(storedValue) : storedValue;
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error("Error writing to localStorage", error);
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}

const App: React.FC = () => {
  const initialAppState = { 
    groups: [], 
    fixtures: {}, 
    knockout: [], 
    countdownTarget: null, 
    isInitialized: false, 
    qualifiedPlayers: {} 
  };

  const shuffleArray = (array: string[]) => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  };

  const [activeView, setActiveView] = useState<'groups' | 'fixtures' | 'playoffs'>('groups');
  const [state, setState] = useLocalStorage(LOCAL_STORAGE_KEY, initialAppState);
  const [showChampion, setShowChampion] = useState(false);
  const allPlayers = useMemo(() => state.groups.flatMap((g: any) => g.players), [state.groups]);
  
  const finalMatch = useMemo(() => state.knockout.find((m: any) => m.round === 'Final'), [state.knockout]);
  const champion = useMemo(() => {
    if (finalMatch && finalMatch.winnerId) {
      return allPlayers.find((p: any) => p.id === finalMatch.winnerId);
    }
    return null;
  }, [finalMatch, allPlayers]);
  
  useEffect(() => {
    if (champion && !showChampion) {
      setShowChampion(true);
    }
  }, [champion, showChampion]);

  const initializeState = useCallback(() => {
    // Grupos específicos del torneo que ya empezó
    const predefinedGroups = {
      'Grupo A': ["Franklin Serrano", "Ignacio Mnztr", "Leo Nuñez", "Patricio Garcia", "Richard Fuentes", "Sebastian Muñoz"],
      'Grupo B': ["Felipe Flores", "Mauricio Ibarra", "Nando Gomez", "Nelson Aquino", "Nico Machada", "Sebastian Donatti"],
      'Grupo C': ["Bastian Carabantes", "Claudio Arias", "Daycel", "Dylan Mendoza", "Emanuel Sandoval", "Nico Chala"],
      'Grupo D': ["Alex Alvezz", "Cristian Hidalgo", "Javier Cancino", "Jonathan Cohen", "Lucas Sanchez", "Marcos Arriagada", "Matias Palacios"]
    };
    
    const groups = [
      { name: 'Grupo A', players: [] }, 
      { name: 'Grupo B', players: [] }, 
      { name: 'Grupo C', players: [] }, 
      { name: 'Grupo D', players: [] }
    ];
    
    // Asignar jugadores a sus grupos específicos
    let playerIdCounter = 1;
    groups.forEach(group => {
      const groupPlayers = predefinedGroups[group.name as keyof typeof predefinedGroups];
      groupPlayers.forEach(playerName => {
        const playerStats = { 
          id: playerIdCounter++, 
          name: playerName,
          played: 0, 
          wins: 0, 
          draws: 0, 
          losses: 0, 
          goalsFor: 0, 
          goalsAgainst: 0, 
          goalDifference: 0, 
          points: 0 
        };
        group.players.push(playerStats);
      });
    });

    const fixtures: any = {};
    
    // Definir las primeras 3 rondas específicas para cada grupo
    const predefinedRounds = {
      'Grupo A': {
        'Ronda 1': [
          { player1: "Sebastian Muñoz", player2: "Ignacio Mnztr" },
          { player1: "Richard Fuentes", player2: "Franklin Serrano" },
          { player1: "Patricio Garcia", player2: "Leo Nuñez" }
        ],
        'Ronda 2': [
          { player1: "Sebastian Muñoz", player2: "Franklin Serrano" },
          { player1: "Ignacio Mnztr", player2: "Leo Nuñez" },
          { player1: "Richard Fuentes", player2: "Patricio Garcia" }
        ],
        'Ronda 3': [
          { player1: "Sebastian Muñoz", player2: "Leo Nuñez" },
          { player1: "Franklin Serrano", player2: "Patricio Garcia" },
          { player1: "Ignacio Mnztr", player2: "Richard Fuentes" }
        ]
      },
      'Grupo B': {
        'Ronda 1': [
          { player1: "Nelson Aquino", player2: "Mauricio Ibarra" },
          { player1: "Nico Machada", player2: "Felipe Flores" },
          { player1: "Nando Gomez", player2: "Sebastian Donatti" }
        ],
        'Ronda 2': [
          { player1: "Nelson Aquino", player2: "Felipe Flores" },
          { player1: "Mauricio Ibarra", player2: "Sebastian Donatti" },
          { player1: "Nico Machada", player2: "Nando Gomez" }
        ],
        'Ronda 3': [
          { player1: "Nelson Aquino", player2: "Sebastian Donatti" },
          { player1: "Felipe Flores", player2: "Nando Gomez" },
          { player1: "Mauricio Ibarra", player2: "Nico Machada" }
        ]
      },
      'Grupo C': {
        'Ronda 1': [
          { player1: "Emanuel Sandoval", player2: "Claudio Arias" },
          { player1: "Nico Chala", player2: "Dylan Mendoza" },
          { player1: "Bastian Carabantes", player2: "Daycel" }
        ],
        'Ronda 2': [
          { player1: "Emanuel Sandoval", player2: "Dylan Mendoza" },
          { player1: "Claudio Arias", player2: "Daycel" },
          { player1: "Nico Chala", player2: "Bastian Carabantes" }
        ],
        'Ronda 3': [
          { player1: "Emanuel Sandoval", player2: "Daycel" },
          { player1: "Dylan Mendoza", player2: "Bastian Carabantes" },
          { player1: "Claudio Arias", player2: "Nico Chala" }
        ]
      },
      'Grupo D': {
        'Ronda 1': [
          { player1: "Cristian Hidalgo", player2: "Matias Palacios" },
          { player1: "Javier Cancino", player2: "Jonathan Cohen" },
          { player1: "Alex Alvezz", player2: "Lucas Sanchez" },
          { player1: "Marcos Arriagada", player2: null }
        ],
        'Ronda 2': [
          { player1: "Marcos Arriagada", player2: "Matias Palacios" },
          { player1: "Cristian Hidalgo", player2: "Lucas Sanchez" },
          { player1: "Javier Cancino", player2: "Alex Alvezz" },
          { player1: "Jonathan Cohen", player2: null }
        ],
        'Ronda 3': [
          { player1: "Marcos Arriagada", player2: "Jonathan Cohen" },
          { player1: "Matias Palacios", player2: "Lucas Sanchez" },
          { player1: "Cristian Hidalgo", player2: "Javier Cancino" },
          { player1: "Alex Alvezz", player2: null }
        ]
      }
    };

    groups.forEach(group => {
      const groupFixtures: any[] = [];
      const players = group.players;
      const numPlayers = players.length;
      const totalRounds = numPlayers % 2 === 0 ? numPlayers - 1 : numPlayers;
      
      // Función helper para encontrar el ID del jugador por nombre
      const findPlayerId = (playerName: string) => {
        const player = players.find((p: any) => p.name === playerName);
        return player ? player.id : null;
      };

      // Agregar las primeras 3 rondas específicas
      const predefinedGroupRounds = predefinedRounds[group.name as keyof typeof predefinedRounds];
      if (predefinedGroupRounds) {
        Object.entries(predefinedGroupRounds).forEach(([roundName, matches], index) => {
          const roundMatches: any[] = [];
          matches.forEach((match, matchIndex) => {
            if (match.player2 !== null) {
              const player1Id = findPlayerId(match.player1);
              const player2Id = findPlayerId(match.player2);
              if (player1Id && player2Id) {
                roundMatches.push({
                  id: `${group.name}-R${index + 1}-M${matchIndex + 1}`,
                  player1Id: player1Id,
                  player2Id: player2Id,
              score1: null,
                  score2: null
            });
          }
        }
          });
          groupFixtures.push({ name: roundName, matches: roundMatches });
        });
      }

      // Generar las rondas restantes de forma aleatoria pero coherente
      const remainingRounds = totalRounds - 3;
      if (remainingRounds > 0) {
        // Crear lista de enfrentamientos ya jugados
        const playedMatches = new Set();
        groupFixtures.forEach((round: any) => {
          round.matches.forEach((match: any) => {
            const pair = [match.player1Id, match.player2Id].sort();
            playedMatches.add(`${pair[0]}-${pair[1]}`);
          });
      });

        // Generar rondas restantes
        const playerIds = players.map((p: any) => p.id);
        for (let r = 3; r < totalRounds; r++) {
          const roundMatches: any[] = [];
          const availablePlayers = [...playerIds];
          const usedPlayers = new Set();

          while (availablePlayers.length > 1) {
            const player1 = availablePlayers.shift();
            if (!player1 || usedPlayers.has(player1)) continue;

            // Buscar un oponente que no haya jugado contra player1
            let opponent = null;
            for (let i = 0; i < availablePlayers.length; i++) {
              const player2 = availablePlayers[i];
              const pair = [player1, player2].sort();
              const pairKey = `${pair[0]}-${pair[1]}`;
              
              if (!playedMatches.has(pairKey) && !usedPlayers.has(player2)) {
                opponent = player2;
                break;
              }
            }

            if (opponent) {
              roundMatches.push({
                id: `${group.name}-R${r + 1}-M${roundMatches.length + 1}`,
                player1Id: player1,
                player2Id: opponent,
                score1: null,
                score2: null
              });
              
              const pair = [player1, opponent].sort();
              playedMatches.add(`${pair[0]}-${pair[1]}`);
              usedPlayers.add(opponent);
              
              // Remover el oponente de availablePlayers
              const opponentIndex = availablePlayers.indexOf(opponent);
              if (opponentIndex > -1) {
                availablePlayers.splice(opponentIndex, 1);
              }
            }
          }

          groupFixtures.push({ name: `Ronda ${r + 1}`, matches: roundMatches });
        }
      }

      fixtures[group.name] = groupFixtures;
    });
    
    setState((prev: any) => ({ ...initialAppState, groups, fixtures, isInitialized: true, countdownTarget: prev.countdownTarget }));
  }, [setState]);

  const updateMatchScore = useCallback((matchId: string, score1: number, score2: number, groupName: string) => {
    setState((prev: any) => {
      const newGroups = JSON.parse(JSON.stringify(prev.groups));
      const newFixtures = JSON.parse(JSON.stringify(prev.fixtures));
      const group = newGroups.find((g: any) => g.name === groupName);
      if (!group) return prev;
      
      let matchToUpdate: any;
      for (const round of newFixtures[groupName]) {
        matchToUpdate = round.matches.find((m: any) => m.id === matchId);
        if (matchToUpdate) break;
      }
      if (!matchToUpdate) return prev;
      
      const oldScore1 = matchToUpdate.score1;
      const oldScore2 = matchToUpdate.score2;
      const player1 = group.players.find((p: any) => p.id === matchToUpdate.player1Id);
      const player2 = group.players.find((p: any) => p.id === matchToUpdate.player2Id);
      if (!player1 || !player2) return prev;
      
      // Revert previous scores if they existed
      if (oldScore1 !== null && oldScore2 !== null) {
        player1.played--; player2.played--;
        player1.goalsFor -= oldScore1; player1.goalsAgainst -= oldScore2;
        player2.goalsFor -= oldScore2; player2.goalsAgainst -= oldScore1;
        if (oldScore1 > oldScore2) { 
          player1.wins--; player2.losses--; player1.points -= 3; 
        } else if (oldScore1 < oldScore2) { 
          player2.wins--; player1.losses--; player2.points -= 3; 
        } else { 
          player1.draws--; player2.draws--; player1.points -= 1; player2.points -= 1; 
        }
      }
      
      // Apply new scores
      matchToUpdate.score1 = score1; 
      matchToUpdate.score2 = score2;
      player1.played++; 
      player2.played++;
      player1.goalsFor += score1; 
      player1.goalsAgainst += score2;
      player2.goalsFor += score2; 
      player2.goalsAgainst += score1;
      
      // CORREGIDO: Sistema de puntuación correcto
      if (score1 > score2) { 
        player1.wins++; player2.losses++; player1.points += 3; 
      } else if (score1 < score2) { 
        player2.wins++; player1.losses++; player2.points += 3; 
            } else {
        player1.draws++; player2.draws++; player1.points += 1; player2.points += 1; 
      }
      
      player1.goalDifference = player1.goalsFor - player1.goalsAgainst;
      player2.goalDifference = player2.goalsFor - player2.goalsAgainst;
      return { ...prev, groups: newGroups, fixtures: newFixtures };
    });
  }, [setState]);

  const handleSetCountdown = useCallback((date: string) => setState((prev: any) => ({ ...prev, countdownTarget: date })), [setState]);
  
  const handleQualifyPlayers = useCallback((groupName: string, playerIds: number[]) => { 
    setState((prev: any) => ({ ...prev, qualifiedPlayers: { ...prev.qualifiedPlayers, [groupName]: playerIds } })); 
  }, [setState]);

  const generateKnockout = useCallback(() => {
    const allQualifiedIds = Object.values(state.qualifiedPlayers).flat();
    if (allQualifiedIds.length !== 16) { 
      alert("Se necesitan 16 jugadores clasificados (4 de cada grupo) para generar los play-offs."); 
      return; 
    }
    const { 'Grupo A': a, 'Grupo B': b, 'Grupo C': c, 'Grupo D': d } = state.qualifiedPlayers;
    
    const roundOf16Pairs = [
      { p1: a[0], p2: b[3] }, { p1: b[1], p2: a[2] }, { p1: b[0], p2: a[3] }, { p1: a[1], p2: b[2] },
      { p1: c[0], p2: d[3] }, { p1: d[1], p2: c[2] }, { p1: d[0], p2: c[3] }, { p1: c[1], p2: d[2] }
    ];
    
    const matches: any[] = []; 
    let id = 1;
    for (let i = 0; i < 8; i++) { 
      matches.push({ 
        id: id++, 
        round: 'Round of 16', 
        player1Id: roundOf16Pairs[i].p1, 
        player2Id: roundOf16Pairs[i].p2, 
        winnerId: null, 
        score1: null, 
        score2: null, 
        nextMatchId: 9 + Math.floor(i / 2), 
        position: i % 2 === 0 ? 'top' : 'bottom' 
      }); 
    }
    for (let i = 0; i < 4; i++) { 
      matches.push({ 
        id: id++, 
        round: 'Quarter Finals', 
        player1Id: null, 
        player2Id: null, 
        winnerId: null, 
        score1: null, 
        score2: null, 
        nextMatchId: 13 + Math.floor(i / 2), 
        position: i % 2 === 0 ? 'top' : 'bottom' 
      }); 
    }
    for (let i = 0; i < 2; i++) { 
      matches.push({ 
        id: id++, 
        round: 'Semi Finals', 
        player1Id: null, 
        player2Id: null, 
        winnerId: null, 
        score1: null, 
        score2: null, 
        nextMatchId: 15, 
        position: i % 2 === 0 ? 'top' : 'bottom' 
      }); 
    }
    matches.push({ 
      id: id++, 
      round: 'Final', 
      player1Id: null, 
      player2Id: null, 
      winnerId: null, 
      score1: null, 
      score2: null, 
      nextMatchId: null, 
      position: 'top' 
    });
    setState((prev: any) => ({ ...prev, knockout: matches })); 
    setActiveView('playoffs');
  }, [state.qualifiedPlayers, setState]);

  const updateKnockoutWinner = useCallback((matchId: number, winnerId: number, score1: number, score2: number) => {
    setState((prev: any) => {
      const newKnockout = JSON.parse(JSON.stringify(prev.knockout));
      const match = newKnockout.find((m: any) => m.id === matchId);
      if (!match || match.winnerId) return prev;
      match.winnerId = winnerId; 
      match.score1 = score1; 
      match.score2 = score2;
      if (match.nextMatchId) {
        const nextMatch = newKnockout.find((m: any) => m.id === match.nextMatchId);
        if (nextMatch) { 
          if (match.position === 'top') nextMatch.player1Id = winnerId; 
          else nextMatch.player2Id = winnerId; 
        }
      }
      return { ...prev, knockout: newKnockout };
    });
  }, [setState]);

  const resetTournament = () => {
    if (window.confirm('¿Estás seguro de volver al inicio? Todo el progreso del torneo actual será eliminado.')) {
      window.localStorage.removeItem(LOCAL_STORAGE_KEY);
      window.location.reload();
    }
  };

  if (!state.isInitialized) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center p-4 text-center score-match-background">
        <TrophyIcon className="w-24 h-24 sm:w-32 sm:h-32 text-brand-gold drop-shadow-[0_5px_15px_rgba(252,211,77,0.3)]" />
        <h1 className="font-oswald text-3xl sm:text-4xl md:text-5xl text-brand-gold mt-4 text-shadow-lg uppercase tracking-wider">
          {APP_TITLE}
        </h1>
        <div className="my-8 max-w-6xl w-full card-style p-6">
          <h2 className="font-oswald text-2xl text-brand-gold mb-6 text-center">Grupos del Torneo</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { name: 'Grupo A', players: ["Franklin Serrano", "Ignacio Mnztr", "Leo Nuñez", "Patricio Garcia", "Richard Fuentes", "Sebastian Muñoz"] },
              { name: 'Grupo B', players: ["Felipe Flores", "Mauricio Ibarra", "Nando Gomez", "Nelson Aquino", "Nico Machada", "Sebastian Donatti"] },
              { name: 'Grupo C', players: ["Bastian Carabantes", "Claudio Arias", "Daycel", "Dylan Mendoza", "Emanuel Sandoval", "Nico Chala"] },
              { name: 'Grupo D', players: ["Alex Alvezz", "Cristian Hidalgo", "Javier Cancino", "Jonathan Cohen", "Lucas Sanchez", "Marcos Arriagada", "Matias Palacios"] }
            ].map(group => (
              <div key={group.name} className="bg-black/20 p-4 rounded-lg border border-brand-gold/30">
                <h3 className="font-oswald text-lg text-brand-gold mb-3 text-center">{group.name}</h3>
                <div className="space-y-1">
                  {group.players.map(player => (
                    <p key={player} className="text-brand-gold-light text-sm truncate">• {player}</p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        <button onClick={initializeState} className="btn-primary">
          Iniciar Torneo
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-2 sm:p-4 md:p-8 score-match-background">
      <header className="text-center mb-8">
        <div className="flex justify-center items-center gap-2 sm:gap-4">
          <TrophyIcon className="w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 text-brand-gold" />
          <h1 className="font-oswald text-xl sm:text-3xl md:text-5xl text-brand-gold text-shadow-md uppercase tracking-wide">
            {APP_TITLE}
            </h1>
        </div>
      </header>

      <nav className="flex justify-center flex-wrap gap-2 md:gap-4 mb-8 bg-black/30 p-2 rounded-lg max-w-lg sm:max-w-xl mx-auto">
        <button
          onClick={() => setActiveView('groups')}
          className={`btn-secondary flex-grow ${activeView === 'groups' ? 'btn-active' : 'btn-inactive'}`}
        >
          Grupos
        </button>
        <button
          onClick={() => setActiveView('fixtures')}
          className={`btn-secondary flex-grow ${activeView === 'fixtures' ? 'btn-active' : 'btn-inactive'}`}
        >
          Partidos
        </button>
        <button
          onClick={() => setActiveView('playoffs')}
          className={`btn-secondary flex-grow ${activeView === 'playoffs' ? 'btn-active' : 'btn-inactive'}`}
        >
          Play-offs
        </button>
        <button
          onClick={resetTournament}
          className="btn-secondary flex-grow bg-red-800/90 hover:bg-red-700 text-white"
        >
          Volver al Inicio
        </button>
      </nav>

      <main className="max-w-7xl mx-auto">
        <div className="mb-8">
          <CountdownTimer deadline={state.countdownTarget} setTargetDate={handleSetCountdown} />
        </div>
        
        {activeView === 'groups' && Object.values(state.qualifiedPlayers).flat().length !== 16 && (
          <div className="text-center my-4 p-4 card-style rounded-lg border-2 border-yellow-500/50">
            <p className="font-semibold text-yellow-300 text-base sm:text-lg font-oswald">
              Selecciona 4 jugadores de cada grupo y confirma para generar los play-offs.
            </p>
            </div>
        )}
        
        {activeView === 'groups' && Object.values(state.qualifiedPlayers).flat().length === 16 && (
          <div className="text-center my-6">
            <button
              onClick={generateKnockout}
              className="px-6 py-3 sm:px-8 text-lg sm:text-xl bg-green-600 text-white font-bold rounded-lg shadow-lg hover:bg-green-700 transition-all transform hover:scale-105 font-oswald uppercase"
            >
              Generar Play-offs
            </button>
          </div>
        )}

        {activeView === 'groups' && (
          <div className="space-y-12">
            {state.groups.map((group: any) => (
              <div key={group.name}>
                <GroupTable
                  group={group}
                  qualifiedPlayers={state.qualifiedPlayers[group.name] || []}
                  onSelectPlayer={(playerId: number) => {
                    setState((prev: any) => {
                      const currentSelection = prev.qualifiedPlayers[group.name] || [];
                      const newSelection = currentSelection.includes(playerId)
                        ? currentSelection.filter((id: number) => id !== playerId)
                        : [...currentSelection, playerId];
                      return { ...prev, qualifiedPlayers: { ...prev.qualifiedPlayers, [group.name]: newSelection } };
                    });
                  }}
                />
                <div className="mt-6 text-center p-4 bg-black/20 card-style">
                <button
                    onClick={() => handleQualifyPlayers(group.name, state.qualifiedPlayers[group.name] || [])}
                    className="px-6 py-2 bg-brand-gold text-brand-blue font-bold rounded hover:bg-yellow-500 disabled:bg-gray-600 disabled:text-gray-300 disabled:cursor-not-allowed transition-colors font-oswald uppercase"
                    disabled={(state.qualifiedPlayers[group.name]?.length || 0) !== 4}
                >
                    Confirmar 4 Clasificados
                </button>
            </div>
          </div>
            ))}
        </div>
        )}

        {activeView === 'fixtures' && (
          <Fixtures 
            groups={state.groups} 
            fixtures={state.fixtures} 
            allPlayers={allPlayers} 
            updateMatchScore={updateMatchScore} 
          />
        )}

        {activeView === 'playoffs' && (
          <PlayoffBracket 
            matches={state.knockout} 
            players={allPlayers} 
            onUpdateWinner={updateKnockoutWinner} 
          />
        )}
      </main>
    </div>
  );
};

export default App;