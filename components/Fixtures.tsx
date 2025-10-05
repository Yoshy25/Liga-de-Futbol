
import React, { useState } from 'react';
import { Group, Match, TournamentData } from '../types';

interface FixturesProps {
  tournamentData: TournamentData;
  onUpdateScore: (groupName: string, matchId: string, score1: number, score2: number) => void;
  onGenerateFixtures: () => void;
}

const FixtureMatch: React.FC<{
    groupName: string;
    match: Match;
    onUpdateScore: (groupName: string, matchId: string, score1: number, score2: number) => void;
}> = ({ groupName, match, onUpdateScore }) => {
    const [score1, setScore1] = useState<string>(match.score1?.toString() ?? '');
    const [score2, setScore2] = useState<string>(match.score2?.toString() ?? '');
    const [isEditing, setIsEditing] = useState(false);

    const handleSave = () => {
        const s1 = parseInt(score1, 10);
        const s2 = parseInt(score2, 10);
        if (!isNaN(s1) && !isNaN(s2)) {
            onUpdateScore(groupName, match.id, s1, s2);
            setIsEditing(false);
        }
    };

    return (
        <div className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg hover:bg-gray-700/50 transition-colors">
            <span className={`w-1/3 text-right font-semibold ${match.played && (match.score1 ?? 0) > (match.score2 ?? 0) ? 'text-yellow-400' : 'text-white'}`}>{match.player1}</span>
            {isEditing ? (
                <div className="flex items-center gap-2 mx-4">
                    <input type="number" value={score1} onChange={e => setScore1(e.target.value)} className="w-12 text-center bg-gray-900 rounded border border-gray-600 focus:ring-yellow-500 focus:border-yellow-500" />
                    <span>-</span>
                    <input type="number" value={score2} onChange={e => setScore2(e.target.value)} className="w-12 text-center bg-gray-900 rounded border border-gray-600 focus:ring-yellow-500 focus:border-yellow-500" />
                </div>
            ) : (
                <div className="mx-4 text-lg font-bold text-gray-400">
                    {match.played ? `${match.score1} - ${match.score2}` : 'vs'}
                </div>
            )}
            <span className={`w-1/3 text-left font-semibold ${match.played && (match.score2 ?? 0) > (match.score1 ?? 0) ? 'text-yellow-400' : 'text-white'}`}>{match.player2}</span>
            
            <div className="w-20 text-right">
                {isEditing ? (
                    <button onClick={handleSave} className="text-sm bg-green-600 text-white px-2 py-1 rounded hover:bg-green-500">Guardar</button>
                ) : (
                    <button onClick={() => setIsEditing(true)} className="text-sm bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-500">Editar</button>
                )}
            </div>
        </div>
    );
};

const Fixtures: React.FC<FixturesProps> = ({ tournamentData, onUpdateScore, onGenerateFixtures }) => {
  const hasFixtures = tournamentData.groups.some(g => g.matches.length > 0);
  
  return (
    <div className="space-y-8">
      {!hasFixtures && (
        <div className="text-center p-8 bg-gray-800/50 rounded-lg">
          <h3 className="text-2xl font-bold text-white mb-4">Fase de Grupos no generada</h3>
          <p className="text-gray-400 mb-6">Presiona el botón para crear los enfrentamientos de todos los grupos.</p>
          <button 
            onClick={onGenerateFixtures}
            className="bg-yellow-500 text-gray-900 font-bold py-3 px-6 rounded-lg hover:bg-yellow-400 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:ring-opacity-75 transition-all duration-200 text-lg shadow-lg animate-pulse"
          >
            Generar Fixtures
          </button>
        </div>
      )}

      {hasFixtures && tournamentData.groups.map(group => (
        <div key={group.name} className="bg-gray-800/50 backdrop-blur-sm rounded-xl shadow-lg border border-gray-700/50 p-2 sm:p-4">
          <h3 className="text-xl sm:text-2xl font-bold text-yellow-400 p-3 bg-gray-900/50 rounded-t-lg text-center">
            Partidos - {group.name}
          </h3>
          <div className="space-y-2 p-2 sm:p-4">
            {group.matches.map(match => (
              <FixtureMatch key={match.id} groupName={group.name} match={match} onUpdateScore={onUpdateScore} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default Fixtures;
