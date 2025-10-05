import React, { useState } from 'react';
import { PlayoffMatch, TournamentData } from '../types';
import { TrophyIcon } from './TrophyIcon';

interface PlayoffBracketProps {
    tournamentData: TournamentData;
    onUpdatePlayoffScore: (round: keyof TournamentData['playoffs'], matchId: number, score1: number, score2: number) => void;
    onGeneratePlayoffs: () => void;
}

const MatchCard: React.FC<{
    match: PlayoffMatch;
    round: keyof TournamentData['playoffs'];
    onUpdatePlayoffScore: (round: keyof TournamentData['playoffs'], matchId: number, score1: number, score2: number) => void;
}> = ({ match, round, onUpdatePlayoffScore }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [score1, setScore1] = useState<string>(match.participants[0]?.score?.toString() ?? '');
    const [score2, setScore2] = useState<string>(match.participants[1]?.score?.toString() ?? '');

    const handleSave = () => {
        const s1 = parseInt(score1, 10);
        const s2 = parseInt(score2, 10);
        if (!isNaN(s1) && !isNaN(s2)) {
            onUpdatePlayoffScore(round, match.id, s1, s2);
        }
        setIsEditing(false);
    }
    
    const p1 = match.participants[0];
    const p2 = match.participants[1];

    if (!p1?.name && !p2?.name) {
        return <div className="h-24 bg-gray-800/30 rounded-lg flex items-center justify-center text-gray-500 text-sm">Por definir</div>;
    }

    return (
        <div className={`bg-gray-800/50 rounded-lg p-3 text-sm flex flex-col justify-center space-y-2 shadow-md ${match.winner ? 'border-l-4 border-yellow-400' : ''}`}>
            <div className={`flex justify-between items-center ${match.winner === p1?.name ? 'font-bold text-yellow-400' : ''}`}>
                <span>{p1?.name || '---'}</span>
                {isEditing ? <input type="number" value={score1} onChange={e => setScore1(e.target.value)} className="w-10 text-center bg-gray-900 rounded border border-gray-600" /> : <span className="font-bold">{p1?.score ?? '-'}</span>}
            </div>
            <div className={`flex justify-between items-center ${match.winner === p2?.name ? 'font-bold text-yellow-400' : ''}`}>
                <span>{p2?.name || '---'}</span>
                {isEditing ? <input type="number" value={score2} onChange={e => setScore2(e.target.value)} className="w-10 text-center bg-gray-900 rounded border border-gray-600" /> : <span className="font-bold">{p2?.score ?? '-'}</span>}
            </div>
            { (p1?.name && p2?.name) && (
              isEditing ? 
                <button onClick={handleSave} className="text-xs bg-green-600 px-2 py-1 rounded self-center mt-1">Guardar</button> :
                <button onClick={() => setIsEditing(true)} className="text-xs bg-blue-600 px-2 py-1 rounded self-center mt-1">Editar</button>
             )}
        </div>
    );
};

const PlayoffBracket: React.FC<PlayoffBracketProps> = ({ tournamentData, onUpdatePlayoffScore, onGeneratePlayoffs }) => {
    const { roundOf16, quarterFinals, semiFinals, final, champion } = tournamentData.playoffs;

    const isPlayoffsGenerated = roundOf16.some(m => m.participants[0]?.name);

    if (!isPlayoffsGenerated) {
      return (
        <div className="text-center p-8 bg-gray-800/50 rounded-lg">
          <h3 className="text-2xl font-bold text-white mb-4">Playoffs no generados</h3>
          <p className="text-gray-400 mb-6">Completa la fase de grupos y luego genera los enfrentamientos de playoffs.</p>
          <button 
            onClick={onGeneratePlayoffs}
            className="bg-yellow-500 text-gray-900 font-bold py-3 px-6 rounded-lg hover:bg-yellow-400 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:ring-opacity-75 transition-all duration-200 text-lg shadow-lg"
          >
            Generar Playoffs
          </button>
        </div>
      );
    }
    
    return (
        <div className="text-white">
            {champion && (
                <div className="text-center mb-12 animate-fade-in-down">
                    {/* FIX: TrophyIcon component was used without being imported. */}
                    <TrophyIcon className="w-24 h-24 mx-auto text-yellow-400" />
                    <h2 className="text-5xl font-black text-yellow-400 tracking-wider mt-4">CAMPEÓN</h2>
                    <p className="text-3xl mt-2 text-white">{champion}</p>
                </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-x-8 gap-y-12">
                
                <div className="space-y-8 flex flex-col justify-around">
                    <h3 className="text-center font-bold text-xl text-yellow-400">Octavos de Final</h3>
                    {roundOf16.map(match => <MatchCard key={match.id} match={match} round="roundOf16" onUpdatePlayoffScore={onUpdatePlayoffScore} />)}
                </div>

                <div className="space-y-24 flex flex-col justify-around">
                     <h3 className="text-center font-bold text-xl text-yellow-400">Cuartos de Final</h3>
                    {quarterFinals.map(match => <MatchCard key={match.id} match={match} round="quarterFinals" onUpdatePlayoffScore={onUpdatePlayoffScore} />)}
                </div>

                <div className="space-y-48 flex flex-col justify-around">
                     <h3 className="text-center font-bold text-xl text-yellow-400">Semifinales</h3>
                    {semiFinals.map(match => <MatchCard key={match.id} match={match} round="semiFinals" onUpdatePlayoffScore={onUpdatePlayoffScore} />)}
                </div>
                
                <div className="flex flex-col justify-center items-center">
                    <h3 className="text-center font-bold text-2xl text-yellow-400 mb-8">Final</h3>
                    {final.map(match => <MatchCard key={match.id} match={match} round="final" onUpdatePlayoffScore={onUpdatePlayoffScore} />)}
                </div>

            </div>
        </div>
    );
};

export default PlayoffBracket;