import React, { useState, useEffect } from 'react';

interface CountdownTimerProps {
  deadline: string | null;
  setTargetDate: (date: string) => void;
}

const CountdownTimer: React.FC<CountdownTimerProps> = ({ deadline, setTargetDate }) => {
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  } | null>(null);
  const [dateInput, setDateInput] = useState('');
  const [timeInput, setTimeInput] = useState('');
  const [linkCopied, setLinkCopied] = useState(false);

  const calculateTimeLeft = (target: string) => {
    if (!target) return null;
    const difference = +new Date(target) - +new Date();
    if (difference <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / 1000 / 60) % 60),
      seconds: Math.floor((difference / 1000) % 60)
    };
  };

  useEffect(() => {
    const hash = window.location.hash;
    if (hash.startsWith('#timer=')) {
      const dateFromHash = decodeURIComponent(hash.substring(7));
      if (!isNaN(new Date(dateFromHash).getTime())) {
        setTargetDate(dateFromHash);
      }
    }
  }, [setTargetDate]);

  useEffect(() => {
    if (!deadline) {
      setTimeLeft(null);
      return;
    }
    setTimeLeft(calculateTimeLeft(deadline));
    const timer = setInterval(() => setTimeLeft(calculateTimeLeft(deadline)), 1000);
    return () => clearInterval(timer);
  }, [deadline]);

  const handleSetTimer = () => {
    if (dateInput && timeInput) {
      const newTargetDate = `${dateInput}T${timeInput}`;
      setTargetDate(newTargetDate);
      window.location.hash = `timer=${encodeURIComponent(newTargetDate)}`;
    }
  };

  const handleStopTimer = () => {
    setTargetDate('');
    window.location.hash = '';
  };

  const handleShare = () => {
    if (deadline) {
      const url = `${window.location.origin}${window.location.pathname}#timer=${encodeURIComponent(deadline)}`;
      navigator.clipboard.writeText(url).then(() => {
        setLinkCopied(true);
        setTimeout(() => setLinkCopied(false), 2000);
      }).catch(err => {
        console.error('Error al copiar enlace al portapapeles: ', err);
        alert('No se pudo copiar el enlace automáticamente. Por favor, cópialo manualmente:\n\n' + url);
      });
    }
  };

  const isTimeUp = timeLeft && Object.values(timeLeft).every(v => v === 0);

  return (
    <div className="card-style">
      <h2 className="card-header">Plazo de la Fecha</h2>
      <div className="p-6">
        {deadline && timeLeft ? (
          <div className="flex justify-center flex-wrap gap-4 md:gap-6 my-4">
            {isTimeUp ? (
              <p className="font-teko text-5xl text-red-500 text-shadow-md">¡TIEMPO CUMPLIDO!</p>
            ) : (
              Object.entries(timeLeft).map(([interval, value]) => (
                <div key={interval} className="flex flex-col items-center bg-black/30 p-4 rounded-lg min-w-[90px] border-b-4 border-brand-gold/50">
                  <span className="font-teko text-7xl font-bold text-brand-gold-light leading-none">
                    {value.toString().padStart(2, '0')}
                  </span>
                  <span className="text-sm uppercase text-brand-gold font-oswald">
                    {interval === 'days' ? 'días' : 
                     interval === 'hours' ? 'horas' : 
                     interval === 'minutes' ? 'min' : 'seg'}
                  </span>
                </div>
              ))
            )}
          </div>
        ) : (
          <p className="text-center text-brand-gold-light my-8 font-oswald text-xl">
            No hay temporizador activo.
          </p>
        )}

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-6 border-t border-brand-gold/20 pt-6">
          <input
            type="date"
            onChange={e => setDateInput(e.target.value)}
            className="p-2 rounded bg-brand-blue border border-brand-gold text-brand-gold-light focus:outline-none focus:ring-2 focus:ring-brand-gold"
          />
          <input
            type="time"
            onChange={e => setTimeInput(e.target.value)}
            className="p-2 rounded bg-brand-blue border border-brand-gold text-brand-gold-light focus:outline-none focus:ring-2 focus:ring-gold"
          />
          <button
            onClick={handleSetTimer}
            className="px-4 py-2 bg-brand-gold text-brand-blue font-bold rounded hover:bg-yellow-500 transition-colors uppercase font-oswald"
          >
            Establecer
          </button>
        </div>

        {deadline && (
          <div className="flex justify-center items-center gap-4 text-center mt-4">
            <button
              onClick={handleShare}
              className="inline-flex items-center gap-2 px-4 py-2 bg-transparent border border-brand-gold text-brand-gold font-bold rounded hover:bg-brand-gold hover:text-brand-blue transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              {linkCopied ? '¡Enlace Copiado!' : 'Compartir'}
            </button>
            <button
              onClick={handleStopTimer}
              className="px-4 py-2 bg-red-800 text-white font-bold rounded hover:bg-red-900 transition-colors"
            >
              Detener
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CountdownTimer;