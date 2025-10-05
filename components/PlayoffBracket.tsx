import React, { useState } from 'react';

interface Match {
  id: number;
  round: string;
  player1Id: number | null;
  player2Id: number | null;
  winnerId: number | null;
  score1: number | null;
  score2: number | null;
  nextMatchId: number | null;
  position: string;
}

interface Player {
  id: number;
  name: string;
}

interface PlayoffBracketProps {
  matches: Match[];
  players: Player[];
  onUpdateWinner: (matchId: number, winnerId: number, score1: number, score2: number) => void;
}

const ScoreModal: React.FC<{
  match: Match;
  players: Player[];
  onClose: () => void;
  onSave: (matchId: number, score1: number, score2: number) => void;
}> = ({ match, players, onClose, onSave }) => {
  const [score1, setScore1] = useState(match.score1?.toString() ?? '');
  const [score2, setScore2] = useState(match.score2?.toString() ?? '');
  
  const player1 = players.find(p => p.id === match.player1Id);
  const player2 = players.find(p => p.id === match.player2Id);
  
  const handleSave = () => {
    const s1 = parseInt(score1, 10);
    const s2 = parseInt(score2, 10);
    if (!isNaN(s1) && !isNaN(s2)) {
      if (s1 === s2) {
        alert("En los play-offs, debe haber un ganador. No se permiten empates.");
        return;
      }
      onSave(match.id, s1, s2);
      onClose();
    }
  };

  if (!player1 || !player2) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 flex justify-center items-center z-50 backdrop-blur-sm p-4">
      <div className="card-style w-full max-w-lg">
        <div className="card-header">Ingresar Resultado</div>
        <div className="p-6 sm:p-8">
          <div className="flex justify-around items-center text-center mb-6">
            <div className="flex-1 px-1">
              <p className="font-oswald font-bold text-lg sm:text-xl text-brand-gold-light truncate">
                {player1.name}
              </p>
              <input
                type="number"
                value={score1}
                onChange={(e) => setScore1(e.target.value)}
                className="mt-2 w-20 sm:w-24 font-teko text-center bg-brand-blue text-brand-gold-light text-4xl sm:text-5xl p-2 rounded border-2 border-brand-gold/50 focus:outline-none focus:ring-2 focus:ring-brand-gold"
                min="0"
              />
            </div>
            <div className="font-teko text-4xl sm:text-6xl font-bold text-brand-gold-light mx-2 sm:mx-4">
              -
            </div>
            <div className="flex-1 px-1">
              <p className="font-oswald font-bold text-lg sm:text-xl text-brand-gold-light truncate">
                {player2.name}
              </p>
              <input
                type="number"
                value={score2}
                onChange={(e) => setScore2(e.target.value)}
                className="mt-2 w-20 sm:w-24 font-teko text-center bg-brand-blue text-brand-gold-light text-4xl sm:text-5xl p-2 rounded border-2 border-brand-gold/50 focus:outline-none focus:ring-2 focus:ring-brand-gold"
                min="0"
              />
            </div>
          </div>
          <div className="flex justify-center space-x-4 mt-8">
            <button
              onClick={onClose}
              className="px-6 py-2 sm:px-8 sm:py-3 bg-gray-700 hover:bg-gray-800 text-white font-oswald uppercase rounded-md transition-colors text-sm sm:text-base"
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              className="px-6 py-2 sm:px-8 sm:py-3 bg-brand-gold hover:bg-yellow-500 text-brand-blue font-oswald uppercase font-bold rounded-md transition-colors text-sm sm:text-base"
            >
              Guardar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const KnockoutMatchCard: React.FC<{
  match: Match;
  players: Player[];
  onClick: () => void;
}> = ({ match, players, onClick }) => {
  const player1 = players.find(p => p.id === match.player1Id);
  const player2 = players.find(p => p.id === match.player2Id);

  const renderPlayer = (player: Player | undefined, score: number | null, isWinner: boolean) => (
    <div className={`knockout-player ${isWinner ? 'winner' : ''}`}>
      <span className="knockout-player-name">{player?.name ?? '...'}</span>
      <span className="knockout-player-score">{score ?? '-'}</span>
    </div>
  );

  const hasPlayers = player1 && player2;
  const canEdit = hasPlayers && !match.winnerId;

  return (
    <div
      onClick={canEdit ? onClick : undefined}
      className={`knockout-match ${canEdit ? 'editable' : ''}`}
    >
      {renderPlayer(player1, match.score1, match.winnerId === player1?.id)}
      <div className="knockout-player-separator" />
      {renderPlayer(player2, match.score2, match.winnerId === player2?.id)}
    </div>
  );
};

const PlayoffBracket: React.FC<PlayoffBracketProps> = ({ matches, players, onUpdateWinner }) => {
  const [editingMatch, setEditingMatch] = useState<Match | null>(null);

  if (matches.length === 0) {
    return (
      <div className="text-center p-8 card-style">
        <h2 className="card-header">Ronda Eliminatoria (Play-off)</h2>
        <p className="text-brand-gold-light mt-4 p-6 text-xl font-oswald">
          La fase de grupos aún no ha terminado o los clasificados no han sido definidos.
        </p>
      </div>
    );
  }

  const handleSaveScore = (matchId: number, score1: number, score2: number) => {
    const match = editingMatch;
    if (!match) return;
    const winnerId = score1 > score2 ? match.player1Id : score2 > score1 ? match.player2Id : null;
    if (winnerId === null) {
      alert("En los play-offs, debe haber un ganador. No se permiten empates.");
      return;
    }
    onUpdateWinner(match.id, winnerId, score1, score2);
    setEditingMatch(null);
  };

  const roundsData = [
    { 
      name: 'Octavos de Final', 
      key: 'Round of 16', 
      matches: matches.filter(m => m.round === 'Round of 16').sort((a,b) => a.id - b.id),
      className: 'round-of-16'
    },
    { 
      name: 'Cuartos de Final', 
      key: 'Quarter Finals', 
      matches: matches.filter(m => m.round === 'Quarter Finals').sort((a,b) => a.id - b.id),
      className: 'quarter-finals'
    },
    { 
      name: 'Semifinales', 
      key: 'Semi Finals', 
      matches: matches.filter(m => m.round === 'Semi Finals').sort((a,b) => a.id - b.id),
      className: 'semi-finals'
    },
    { 
      name: 'Final', 
      key: 'Final', 
      matches: matches.filter(m => m.round === 'Final'),
      className: 'final'
    }
  ];

  const champion = matches.find(m => m.round === 'Final' && m.winnerId !== null);
  const championPlayer = players.find(p => p.id === champion?.winnerId);

  return (
    <div className="w-full">
      <h2 className="font-oswald text-3xl md:text-4xl text-center text-brand-gold mb-8 text-shadow-lg uppercase tracking-widest">
        Fase Final
      </h2>
      <div className="knockout-container-wrapper">
        <div className="bracket">
          {roundsData.map((round, roundIndex) => (
            <div key={round.key} className={`bracket-round ${round.className}`}>
              <h3 className="bracket-round-title">{round.name}</h3>
              <div className="matches-container">
                {round.matches.map((match, matchIndex) => (
                  <div 
                    key={match.id} 
                    className="match-wrapper"
                    style={{ 
                      marginBottom: matchIndex === round.matches.length - 1 ? '0' : '0.75rem'
                    }}
                  >
                    <KnockoutMatchCard
                      match={match}
                      players={players}
                      onClick={() => setEditingMatch(match)}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
          {championPlayer && (
            <div className="bracket-round champion-trophy">
              <h3 className="bracket-round-title">Campeón</h3>
              <div className="champion-box">
              <div className="trophy-icon text-brand-gold">
                🏆
              </div>
              <p className="champion-name">
                {championPlayer.name}
              </p>
              </div>
            </div>
          )}
        </div>
      </div>
      {editingMatch && (
        <ScoreModal
          match={editingMatch}
          players={players}
          onClose={() => setEditingMatch(null)}
          onSave={handleSaveScore}
        />
      )}
    </div>
  );
};

export default PlayoffBracket;