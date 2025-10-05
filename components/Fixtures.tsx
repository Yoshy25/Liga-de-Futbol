import React, { useState } from 'react';

interface Match {
  id: string;
  player1Id: number;
  player2Id: number;
  score1: number | null;
  score2: number | null;
}

interface Round {
  name: string;
  matches: Match[];
}

interface Group {
  name: string;
  players: Array<{
    id: number;
    name: string;
  }>;
}

interface FixturesProps {
  groups: Group[];
  fixtures: { [key: string]: Round[] };
  allPlayers: Array<{ id: number; name: string }>;
  updateMatchScore: (matchId: string, score1: number, score2: number, groupName: string) => void;
}

const ScoreModal: React.FC<{
  match: Match;
  players: Array<{ id: number; name: string }>;
  onClose: () => void;
  onSave: (matchId: string, score1: number, score2: number) => void;
}> = ({ match, players, onClose, onSave }) => {
  const [score1, setScore1] = useState(match.score1?.toString() ?? '');
  const [score2, setScore2] = useState(match.score2?.toString() ?? '');
  
  const player1 = players.find(p => p.id === match.player1Id);
  const player2 = players.find(p => p.id === match.player2Id);
  
  const handleSave = () => {
    const s1 = parseInt(score1, 10);
    const s2 = parseInt(score2, 10);
    if (!isNaN(s1) && !isNaN(s2)) {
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

const Fixtures: React.FC<FixturesProps> = ({ groups, fixtures, allPlayers, updateMatchScore }) => {
  const [selectedGroup, setSelectedGroup] = useState(groups[0]?.name || '');
  const [selectedRound, setSelectedRound] = useState('Ronda 1');
  const [editingMatch, setEditingMatch] = useState<Match | null>(null);

  const groupFixtures = fixtures[selectedGroup] || [];
  const rounds = groupFixtures.map(r => r.name);
  const currentRoundMatches = groupFixtures.find(r => r.name === selectedRound)?.matches || [];

  const handleSaveScore = (matchId: string, score1: number, score2: number) => {
    updateMatchScore(matchId, score1, score2, selectedGroup);
  };

  const getPlayerName = (id: number) => allPlayers.find(p => p.id === id)?.name || 'N/A';

  return (
    <div className="card-style">
      <h2 className="card-header">Partidos de la Fecha</h2>
      <div className="p-4 sm:p-6">
        <div className="flex flex-wrap justify-center gap-4 mb-8">
          <div className="flex flex-col">
            <label className="text-brand-gold-light mb-1 text-sm font-oswald">Grupo:</label>
            <select
              value={selectedGroup}
              onChange={e => setSelectedGroup(e.target.value)}
              className="p-2 rounded bg-brand-blue border border-brand-gold text-brand-gold-light focus:outline-none focus:ring-2 focus:ring-brand-gold"
            >
              {groups.map(g => (
                <option key={g.name} value={g.name}>{g.name}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col">
            <label className="text-brand-gold-light mb-1 text-sm font-oswald">Ronda:</label>
            <select
              value={selectedRound}
              onChange={e => setSelectedRound(e.target.value)}
              className="p-2 rounded bg-brand-blue border border-brand-gold text-brand-gold-light focus:outline-none focus:ring-2 focus:ring-brand-gold"
            >
              {rounds.map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-4 max-w-3xl mx-auto">
          {currentRoundMatches.map(match => (
            <div
              key={match.id}
              onClick={() => setEditingMatch(match)}
              className="bg-black/20 p-3 sm:p-4 rounded-lg flex justify-between items-center cursor-pointer transition-all border-2 border-transparent hover:border-brand-gold hover:bg-black/30"
            >
              <span className="text-right flex-1 font-oswald text-base sm:text-xl truncate pr-2 sm:pr-4 text-brand-gold-light">
                {getPlayerName(match.player1Id)}
              </span>
              <div className="text-center font-teko text-3xl sm:text-4xl text-brand-gold bg-black/30 px-3 py-1 rounded-md">
                {match.score1 !== null ? `${match.score1} - ${match.score2}` : 'VS'}
              </div>
              <span className="text-left flex-1 font-oswald text-base sm:text-xl truncate pl-2 sm:pl-4 text-brand-gold-light">
                {getPlayerName(match.player2Id)}
              </span>
            </div>
          ))}
          {currentRoundMatches.length === 0 && (
            <p className="text-center text-brand-gold-light">No hay partidos para esta ronda.</p>
          )}
        </div>
      </div>

      {editingMatch && (
        <ScoreModal
          match={editingMatch}
          players={allPlayers}
          onClose={() => setEditingMatch(null)}
          onSave={handleSaveScore}
        />
      )}
    </div>
  );
};

export default Fixtures;