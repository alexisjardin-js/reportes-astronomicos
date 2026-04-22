import { useState, useMemo } from 'react';

interface Props {
  type: 'eclipse-anular' | 'eclipse-total' | 'eclipse-lunar' | 'transit' | 'moon-phase' | 'conjunction' | 'none';
  timeStart: string;
  timeEnd: string;
}

export default function EclipseSimulation({ type, timeStart, timeEnd }: Props) {
  const [progress, setProgress] = useState(0);

  const moonSize = type === 'eclipse-total' ? 134 : type === 'transit' ? 40 : 126;

  // X offset para eclipses solares y transit
  const moonX = useMemo(() => {
    const range = 200;
    return -range + (progress / 100) * range;
  }, [progress]);

  // X offset para sombra de la Tierra (Eclipse Lunar y fases de la luna)
  const earthShadowX = useMemo(() => {
    const range = 200;
    return -180 + (progress / 100) * 250;
  }, [progress]);

  // Posición Y compensada para conjunción
  const planet1X = useMemo(() => -100 + (progress / 100) * 100, [progress]);
  const planet1Y = useMemo(() => -50 + (progress / 100) * 50, [progress]);
  const planet2X = useMemo(() => 100 - (progress / 100) * 100, [progress]);
  const planet2Y = useMemo(() => 50 - (progress / 100) * 50, [progress]);

  const ringOpacity = useMemo(() => {
    if (type !== 'eclipse-anular') return 0;
    if (progress > 85) return Math.min((progress - 85) / 15, 1);
    return 0;
  }, [progress, type]);

  const currentTime = useMemo(() => {
    if (!timeStart || !timeEnd) return "00:00";
    const startParts = timeStart.split(':');
    const endParts = timeEnd.split(':');
    if (startParts.length < 2 || endParts.length < 2) return "00:00";
    
    const sh = Number(startParts[0]);
    const sm = Number(startParts[1]);
    const eh = Number(endParts[0]);
    const em = Number(endParts[1]);
    const startMin = sh * 60 + sm;
    const endMin = eh * 60 + em;
    const currentMin = startMin + (progress / 100) * (endMin - startMin);
    const h = Math.floor(currentMin / 60);
    const m = Math.floor(currentMin % 60);
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  }, [progress, timeStart, timeEnd]);

  const status = useMemo(() => {
    if (type === 'eclipse-anular' || type === 'eclipse-total' || type === 'eclipse-lunar' || type === 'transit') {
      if (progress < 15) return 'Fase Inicial';
      if (progress < 40) return 'Detección Parcial';
      if (progress < 70) return 'Ocultación Avanzada';
      if (progress < 90) return 'Fase Pre-Máxima';
      return type === 'eclipse-anular' ? 'Anillo de Fuego' : type === 'eclipse-total' ? 'Eclipse Total' : type === 'eclipse-lunar' ? 'Totalidad Lunar (Luna de Sangre)' : 'Tránsito Central';
    } 
    
    if (type === 'conjunction') {
       if (progress < 30) return 'Aproximación';
       if (progress < 80) return 'Acercamiento visual';
       return 'Conjunción Máxima';
    }
    
    if (type === 'moon-phase') {
       if (progress < 25) return 'Luna Nueva / Creciente';
       if (progress < 75) return 'Cuarto Creciente / Gibosa';
       return 'Luna Llena';
    }
    return '';
  }, [progress, type]);

  return (
    <div className="eclipse-interactive">
      <div className="simulation-display">
        {/* Render Condicional según el tipo de simulación */}
        
        {(type === 'eclipse-anular' || type === 'eclipse-total' || type === 'transit') && (
          <>
            <div className="sim-sun" />
            <div
              className="sim-moon"
              style={{
                width: moonSize,
                height: moonSize,
                transform: `translateX(${moonX}px)`,
              }}
            />
            {type === 'eclipse-anular' && (
               <div className="sim-ring" style={{ opacity: ringOpacity }} />
            )}
          </>
        )}

        {(type === 'eclipse-lunar' || type === 'moon-phase') && (
          <>
            <div className="sim-moon-light" />
            <div 
              className="sim-earth-shadow" 
              style={{
                transform: `translateX(${earthShadowX}px)`,
                background: type === 'moon-phase' ? '#05070a' : 'rgba(0, 0, 0, 0.85)'
              }}
            />
          </>
        )}

        {type === 'conjunction' && (
          <>
             <div className="sim-planet-1" style={{ transform: `translate(${planet1X}px, ${planet1Y}px)` }} />
             <div className="sim-planet-2" style={{ transform: `translate(${planet2X}px, ${planet2Y}px)` }} />
          </>
        )}

      </div>
      <div className="simulation-controls hide-on-print">
        <h3>Simulación del Progreso</h3>
        <p>Desliza para ver la progresión del fenómeno</p>
        <input
          type="range"
          min="0"
          max="100"
          value={progress}
          onChange={e => setProgress(Number(e.target.value))}
        />
        <div className="time-readout">
          <span>{currentTime}</span>
          <span>{status}</span>
        </div>
      </div>
    </div>
  );
}
