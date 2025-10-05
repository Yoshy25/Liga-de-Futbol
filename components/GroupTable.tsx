import React from 'react';
import { TrophyIcon } from './TrophyIcon';

interface Player {
  id: number;
  name: string;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
}

interface Group {
  name: string;
  players: Player[];
}

interface GroupTableProps {
  group: Group;
  qualifiedPlayers: number[];
  onSelectPlayer: (playerId: number) => void;
}

const GroupTable: React.FC<GroupTableProps> = ({ group, qualifiedPlayers, onSelectPlayer }) => {
  const sortedPlayers = [...group.players].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
    if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
    return a.name.localeCompare(b.name);
  });

  return (
    <div className="card-style">
      <h3 className="card-header">{group.name}</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm md:text-base">
          <thead className="font-oswald uppercase text-brand-gold/80 bg-black/30">
            <tr>
              {['#', 'Jugador', 'PJ', 'V', 'E', 'D', 'GF', 'GC', 'DG', 'PTS'].map(header => (
                <th key={header} scope="col" className={`py-3 px-1 sm:px-2 ${header === 'Jugador' ? 'text-left' : 'text-center'}`}>
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedPlayers.map((player, index) => {
              const isSelected = qualifiedPlayers.includes(player.id);
              const isQualifiedZone = index < 4;
              return (
                <tr
                  key={player.id}
                  className={`border-b border-brand-gold/20 transition-colors cursor-pointer hover:bg-brand-gold/20 ${
                    isQualifiedZone ? 'bg-gradient-to-r from-green-600/30 to-transparent' : ''
                  } ${isSelected ? 'bg-yellow-500/40' : ''}`}
                  onClick={() => onSelectPlayer(player.id)}
                >
                  <td className="py-3 px-1 sm:px-2 text-center font-bold">{index + 1}</td>
                  <td className="py-3 px-1 sm:px-2 font-semibold text-brand-gold-light whitespace-nowrap">
                    {index === 0 && <TrophyIcon className="w-4 h-4 text-brand-gold inline mr-2" />}
                    {player.name}
                  </td>
                  <td className="py-3 px-1 sm:px-2 text-center">{player.played}</td>
                  <td className="py-3 px-1 sm:px-2 text-center">{player.wins}</td>
                  <td className="py-3 px-1 sm:px-2 text-center">{player.draws}</td>
                  <td className="py-3 px-1 sm:px-2 text-center">{player.losses}</td>
                  <td className="py-3 px-1 sm:px-2 text-center">{player.goalsFor}</td>
                  <td className="py-3 px-1 sm:px-2 text-center">{player.goalsAgainst}</td>
                  <td className="py-3 px-1 sm:px-2 text-center">{player.goalDifference}</td>
                  <td className="py-3 px-1 sm:px-2 text-center font-bold text-brand-gold-light font-oswald text-base sm:text-lg">
                    {player.points}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default GroupTable;