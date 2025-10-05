
import React, { useState, useEffect, useCallback } from 'react';

interface CountdownTimerProps {
  deadline: string | null;
}

const CountdownTimer: React.FC<CountdownTimerProps> = ({ deadline }) => {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });
  const [isCopied, setIsCopied] = useState(false);

  const calculateTimeLeft = useCallback(() => {
    if (!deadline) return;
    const difference = +new Date(deadline) - +new Date();
    let newTimeLeft = { days: 0, hours: 0, minutes: 0, seconds: 0 };

    if (difference > 0) {
      newTimeLeft = {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      };
    }
    setTimeLeft(newTimeLeft);
  }, [deadline]);

  useEffect(() => {
    if (!deadline) return;
    const timer = setInterval(() => {
      calculateTimeLeft();
    }, 1000);

    return () => clearInterval(timer);
  }, [deadline, calculateTimeLeft]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    });
  };

  if (!deadline) {
    return (
      <div className="text-center p-4 bg-gray-800 rounded-lg shadow-inner">
        <p className="text-gray-400">No hay plazo definido.</p>
      </div>
    );
  }

  return (
    <div className="text-center p-6 bg-gray-900/50 backdrop-blur-sm rounded-xl shadow-lg border border-gray-700/50">
      <h3 className="text-xl font-semibold text-yellow-400 mb-4">Plazo para la Fecha</h3>
      <div className="grid grid-cols-4 gap-2 sm:gap-4 text-white">
        {Object.entries(timeLeft).map(([unit, value]) => (
          <div key={unit} className="flex flex-col items-center bg-gray-800/50 p-3 rounded-lg">
            <span className="text-3xl sm:text-5xl font-bold tracking-tighter">{String(value).padStart(2, '0')}</span>
            <span className="text-xs uppercase text-gray-400">{unit}</span>
          </div>
        ))}
      </div>
      <button 
        onClick={handleShare}
        className="mt-6 w-full bg-yellow-500 text-gray-900 font-bold py-2 px-4 rounded-lg hover:bg-yellow-400 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:ring-opacity-75 transition-all duration-200"
      >
        {isCopied ? '¡Enlace Copiado!' : 'Compartir Enlace del Torneo'}
      </button>
    </div>
  );
};

export default CountdownTimer;
