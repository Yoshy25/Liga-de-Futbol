

import React, { useState, useEffect, useCallback } from 'react';
import { createInitialTournamentData } from './constants';
import { TournamentData, AppView, Group, Match, TeamStats, PlayoffMatch } from './types';
import GroupTable from './components/GroupTable';
import CountdownTimer from './components/CountdownTimer';
import Fixtures from './components/Fixtures';
import { TrophyIcon } from './components/TrophyIcon';
import PlayoffBracket from './components/PlayoffBracket';

const App: React.FC = () => {
  const [tournamentData, setTournamentData] = useState<TournamentData | null>(null);
  const [activeView, setActiveView] = useState<AppView>(AppView.GROUPS);
  const [deadlineInput, setDeadlineInput] = useState<string>('');

  useEffect(() => {
    try {
      const savedData = localStorage.getItem('tournamentData');
      if (savedData) {
        setTournamentData(JSON.parse(savedData));
      } else {
        const initialData = createInitialTournamentData();
        setTournamentData(initialData);
        localStorage.setItem('tournamentData', JSON.stringify(initialData));
      }
    } catch (error) {
      console.error("Failed to load or initialize tournament data:", error);
      const initialData = createInitialTournamentData();
      setTournamentData(initialData);
    }
  }, []);

  useEffect(() => {
    if (tournamentData) {
      localStorage.setItem('tournamentData', JSON.stringify(tournamentData));
      if (tournamentData.countdownDeadline) {
         const date = new Date(tournamentData.countdownDeadline);
         const formattedDate = date.toISOString().slice(0, 16);
         setDeadlineInput(formattedDate);
      }
    }
  }, [tournamentData]);

  const handleSetDeadline = () => {
    if (deadlineInput) {
      setTournamentData(prev => prev ? { ...prev, countdownDeadline: new Date(deadlineInput).toISOString() } : null);
    }
  };
  
  const recalculateGroupStats = useCallback((group: Group): Group => {
    const newTeams: TeamStats[] = group.teams.map(team => ({
        ...team, pj: 0, v: 0, e: 0, d: 0, gf: 0, gc: 0, pts: 0
    }));

    for (const match of group.matches) {
        if (!match.played || match.score1 === null || match.score2 === null) continue;

        const team1 = newTeams.find(t => t.name === match.player1);
        const team2 = newTeams.find(t => t.name === match.player2);

        if (team1 && team2) {
            team1.pj += 1;
            team2.pj += 1;
            team1.gf += match.score1;
            team2.gf += match.score2;
            team1.gc += match.score2;
            team2.gc += match.score1;

            if (match.score1 > match.score2) {
                team1.v += 1;
                team1.pts += 3;
                team2.d += 1;
            } else if (match.score2 > match.score1) {
                team2.v += 1;
                team2.pts += 3;
                team1.d += 1;
            } else {
                team1.e += 1;
                team2.e += 1;
                team1.pts += 1;
                team2.pts += 1;
            }
        }
    }
    return { ...group, teams: newTeams };
  }, []);


  const handleUpdateScore = useCallback((groupName: string, matchId: string, score1: number, score2: number) => {
    setTournamentData(prev => {
        if (!prev) return null;
        
        let targetGroup = prev.groups.find(g => g.name === groupName);
        if (!targetGroup) return prev;
        
        const updatedMatches = targetGroup.matches.map(m =>
            m.id === matchId ? { ...m, score1, score2, played: true } : m
        );
        
        targetGroup = { ...targetGroup, matches: updatedMatches };
        const recalculatedGroup = recalculateGroupStats(targetGroup);

        const newGroups = prev.groups.map(g => g.name === groupName ? recalculatedGroup : g);
        return { ...prev, groups: newGroups };
    });
  }, [recalculateGroupStats]);

  const handleGenerateFixtures = () => {
    setTournamentData(prev => {
      if (!prev) return null;
      const newGroups = prev.groups.map(group => {
        if (group.matches.length > 0) return group; // Already generated

        const newMatches: Match[] = [];
        const teams = group.teams;
        for (let i = 0; i < teams.length; i++) {
          for (let j = i + 1; j < teams.length; j++) {
            newMatches.push({
              id: `${group.name}-${teams[i].name}-${teams[j].name}`,
              player1: teams[i].name,
              player2: teams[j].name,
              score1: null,
              score2: null,
              played: false,
            });
          }
        }
        return { ...group, matches: newMatches };
      });
      return { ...prev, groups: newGroups };
    });
  };

  const handleGeneratePlayoffs = () => {
      if (!tournamentData) return;
      const sortedGroups = tournamentData.groups.map(group => {
          return [...group.teams].sort((a, b) => {
              if (a.pts !== b.pts) return b.pts - a.pts;
              const diffA = a.gf - a.gc;
              const diffB = b.gf - b.gc;
              if (diffA !== diffB) return diffB - diffA;
              return b.gf - a.gf;
          });
      });

      const qualified = sortedGroups.map(group => group.slice(0, 4).map(team => team.name));
      
      const newRoundOf16 = [...tournamentData.playoffs.roundOf16];
      
      const pairings = [
        // A vs B
        { p1: qualified[0][0], p2: qualified[1][3] }, // 1A vs 4B
        { p1: qualified[1][1], p2: qualified[0][2] }, // 2B vs 3A
        { p1: qualified[1][0], p2: qualified[0][3] }, // 1B vs 4A
        { p1: qualified[0][1], p2: qualified[1][2] }, // 2A vs 3B
        // C vs D (CORREGIDO)
        { p1: qualified[2][0], p2: qualified[3][3] }, // 1C vs 4D
        { p1: qualified[3][1], p2: qualified[2][2] }, // 2D vs 3C
        { p1: qualified[3][0], p2: qualified[2][3] }, // 1D vs 4C
        { p1: qualified[2][1], p2: qualified[3][2] }, // 2C vs 3D
      ];

      newRoundOf16.forEach((match, index) => {
          if (pairings[index]) {
              match.participants[0].name = pairings[index].p1;
              match.participants[1].name = pairings[index].p2;
          }
      });

      setTournamentData(prev => prev ? { ...prev, playoffs: { ...prev.playoffs, roundOf16: newRoundOf16 } } : null);
  };
  
    const updateNextRound = (
        currentRoundMatches: PlayoffMatch[],
        nextRoundMatches: PlayoffMatch[],
        updatedMatch: PlayoffMatch
    ) => {
        const nextMatch = nextRoundMatches.find(m => m.id === updatedMatch.nextMatchId);
        if (nextMatch) {
            const opponentMatch = currentRoundMatches.find(
                m => m.nextMatchId === updatedMatch.nextMatchId && m.id !== updatedMatch.id
            );
            if (nextMatch.participants[0].name === updatedMatch.participants[0].name || nextMatch.participants[0].name === updatedMatch.participants[1].name) {
                nextMatch.participants[0].name = updatedMatch.winner;
            } else {
                nextMatch.participants[1].name = updatedMatch.winner;
            }

            if (opponentMatch?.winner) {
                if (nextMatch.participants[0].name === opponentMatch.winner || nextMatch.participants[1].name === opponentMatch.winner) {
                    // Opponent already there
                } else if(nextMatch.participants[0].name === null) {
                    nextMatch.participants[0].name = opponentMatch.winner;
                } else {
                    nextMatch.participants[1].name = opponentMatch.winner;
                }
            }
        }
    };


    const handleUpdatePlayoffScore = (round: keyof TournamentData['playoffs'], matchId: number, score1: number, score2: number) => {
        setTournamentData(prev => {
            if (!prev) return null;
            const newPlayoffs = { ...prev.playoffs };
            const roundMatches = [...newPlayoffs[round] as PlayoffMatch[]];
            const matchIndex = roundMatches.findIndex(m => m.id === matchId);
            if (matchIndex === -1) return prev;
            
            const updatedMatch = { ...roundMatches[matchIndex] };
            updatedMatch.participants[0].score = score1;
            updatedMatch.participants[1].score = score2;
            updatedMatch.winner = score1 > score2 ? updatedMatch.participants[0].name : (score2 > score1 ? updatedMatch.participants[1].name : null);
            
            roundMatches[matchIndex] = updatedMatch;
            (newPlayoffs[round] as PlayoffMatch[]) = roundMatches;

            if (updatedMatch.winner) {
                if (round === 'roundOf16') {
                    updateNextRound(roundMatches, newPlayoffs.quarterFinals, updatedMatch);
                } else if (round === 'quarterFinals') {
                    updateNextRound(roundMatches, newPlayoffs.semiFinals, updatedMatch);
                } else if (round === 'semiFinals') {
                    updateNextRound(roundMatches, newPlayoffs.final, updatedMatch);
                } else if (round === 'final') {
                    newPlayoffs.champion = updatedMatch.winner;
                }
            }
            
            return { ...prev, playoffs: newPlayoffs };
        });
    };

  if (!tournamentData) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900 text-white">
        Cargando torneo...
      </div>
    );
  }

  const renderView = () => {
    switch (activeView) {
      case AppView.GROUPS:
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 xl:gap-8">
            {tournamentData.groups.map(group => (
              <GroupTable key={group.name} group={group} />
            ))}
          </div>
        );
      case AppView.PLAYOFFS:
        return <PlayoffBracket 
                tournamentData={tournamentData} 
                onUpdatePlayoffScore={handleUpdatePlayoffScore}
                onGeneratePlayoffs={handleGeneratePlayoffs}
                />;
      case AppView.FIXTURES:
        return <Fixtures 
                  tournamentData={tournamentData} 
                  onUpdateScore={handleUpdateScore} 
                  onGenerateFixtures={handleGenerateFixtures}
                />;
      default:
        return null;
    }
  };

  const NavButton: React.FC<{view: AppView; label: string}> = ({view, label}) => (
    <button
      onClick={() => setActiveView(view)}
      className={`px-4 py-2 text-sm sm:text-base font-semibold rounded-md transition-all duration-300 ${activeView === view ? 'bg-yellow-400 text-gray-900 shadow-lg' : 'bg-gray-700/50 text-white hover:bg-gray-600/50'}`}
    >
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-900 text-white bg-fixed" style={{backgroundImage: "url('https://www.transparenttextures.com/patterns/carbon-fibre.png')"}}>
      <header className="py-6 text-center bg-black/30 backdrop-blur-sm sticky top-0 z-10 border-b border-yellow-400/20 shadow-lg">
        <div className="container mx-auto px-4 flex flex-col sm:flex-row justify-center items-center gap-4">
          <TrophyIcon className="w-12 h-12 text-yellow-400" />
          <div>
            <h1 className="text-2xl sm:text-4xl font-black text-white tracking-wider">
              Liga Interna <span className="text-yellow-400">Total 90-Tridente</span>
            </h1>
            <p className="text-sm text-gray-400">Score Match Tournament</p>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 bg-gray-800/50 backdrop-blur-sm rounded-xl shadow-lg border border-gray-700/50 p-4">
             <div className="flex justify-center items-center space-x-2 sm:space-x-4">
                <NavButton view={AppView.GROUPS} label="Fase de Grupos" />
                <NavButton view={AppView.FIXTURES} label="Partidos" />
                <NavButton view={AppView.PLAYOFFS} label="Playoffs" />
            </div>
          </div>
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl shadow-lg border border-gray-700/50 p-4 space-y-2">
            <h3 className="text-center font-semibold text-yellow-400">Definir Plazo</h3>
            <div className="flex gap-2">
                <input
                    type="datetime-local"
                    value={deadlineInput}
                    onChange={(e) => setDeadlineInput(e.target.value)}
                    className="w-full bg-gray-900 text-white border border-gray-600 rounded-md px-2 py-1 focus:ring-yellow-500 focus:border-yellow-500"
                />
                <button
                    onClick={handleSetDeadline}
                    className="bg-yellow-500 text-gray-900 font-bold px-3 rounded-md hover:bg-yellow-400 transition-colors"
                >
                    Fijar
                </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 order-2 lg:order-1">
                {renderView()}
            </div>
            <div className="lg:col-span-1 order-1 lg:order-2">
                <CountdownTimer deadline={tournamentData.countdownDeadline} />
            </div>
        </div>
      </main>
      
      <footer className="text-center py-6 mt-8 border-t border-yellow-400/20 text-gray-500 text-sm">
        <p>&copy; {new Date().getFullYear()} Liga Total 90-Tridente. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default App;