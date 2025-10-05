
import React from 'react';
import { Group } from '../types';
import { TrophyIcon } from './TrophyIcon';

interface GroupTableProps {
  group: Group;
}

const GroupTable: React.FC<GroupTableProps> = ({ group }) => {
  const sortedTeams = [...group.teams].sort((a, b) => {
    if (a.pts !== b.pts) return b.pts - a.pts;
    const diffA = a.gf - a.gc;
    const diffB = b.gf - b.gc;
    if (diffA !== diffB) return diffB - diffA;
    if (a.gf !== b.gf) return b.gf - a.gf;
    return a.name.localeCompare(b.name);
  });

  return (
    <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl shadow-lg overflow-hidden border border-gray-700/50 hover:border-yellow-400/50 transition-all duration-300">
      <h3 className="text-xl sm:text-2xl font-bold text-yellow-400 p-4 bg-gray-900/50 border-b border-gray-700/50 text-center">
        {group.name}
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm sm:text-base text-left text-gray-300">
          <thead className="text-xs uppercase text-yellow-400 bg-gray-900/30">
            <tr>
              <th scope="col" className="px-2 py-3 text-center">Pos</th>
              <th scope="col" className="px-4 py-3">Jugador</th>
              <th scope="col" className="px-2 py-3 text-center" title="Partidos Jugados">PJ</th>
              <th scope="col" className="px-2 py-3 text-center" title="Victorias">V</th>
              <th scope="col" className="px-2 py-3 text-center" title="Empates">E</th>
              <th scope="col" className="px-2 py-3 text-center" title="Derrotas">D</th>
              <th scope="col" className="px-2 py-3 text-center" title="Goles a Favor">GF</th>
              <th scope="col" className="px-2 py-3 text-center" title="Goles en Contra">GC</th>
              <th scope="col" className="px-2 py-3 text-center" title="Puntos">PTS</th>
            </tr>
          </thead>
          <tbody>
            {sortedTeams.map((team, index) => (
              <tr key={team.id} className={`border-b border-gray-700/50 ${index < 4 ? 'bg-green-600/10' : 'bg-gray-800/20'} hover:bg-gray-700/50`}>
                <td className="px-2 py-3 font-medium text-center">{index + 1}</td>
                <td scope="row" className="px-4 py-3 font-semibold text-white whitespace-nowrap flex items-center gap-2">
                   {index === 0 && <TrophyIcon className="w-4 h-4 text-yellow-400" />}
                   {team.name}
                </td>
                <td className="px-2 py-3 text-center">{team.pj}</td>
                <td className="px-2 py-3 text-center">{team.v}</td>
                <td className="px-2 py-3 text-center">{team.e}</td>
                <td className="px-2 py-3 text-center">{team.d}</td>
                <td className="px-2 py-3 text-center">{team.gf}</td>
                <td className="px-2 py-3 text-center">{team.gc}</td>
                <td className="px-2 py-3 text-center font-bold text-white">{team.pts}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default GroupTable;
