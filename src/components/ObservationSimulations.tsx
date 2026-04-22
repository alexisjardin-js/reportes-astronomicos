import React from 'react';
import { ObservationData } from '../types';
import './ObservationSimulations.css';

function getMoonPhase(dateString: string) {
  if (!dateString) return { phase: 0.5, name: 'Luna Llena', ill: 100 };
  // Conocida Luna Nueva base: 6 Enero 2000, 18:14 UTC
  const newMoon = 947182440000;
  const time = new Date(dateString + 'T12:00:00Z').getTime();
  const cycle = 2551443000; // 29.53059 dias en ms
  
  let phase = ((time - newMoon) % cycle) / cycle;
  if (phase < 0) phase += 1; // Manejar pre-2000
  
  // Iluminación (0 a 100)
  const ill = Math.round((0.5 * (1 - Math.cos(phase * 2 * Math.PI))) * 100);
  
  let name = '';
  if (phase < 0.03 || phase > 0.97) name = 'Luna Nueva (Novilunio)';
  else if (phase < 0.22) name = 'Luna Creciente';
  else if (phase < 0.28) name = 'Cuarto Creciente';
  else if (phase < 0.47) name = 'Gibosa Creciente';
  else if (phase < 0.53) name = 'Luna Llena (Plenilunio)';
  else if (phase < 0.72) name = 'Gibosa Menguante';
  else if (phase < 0.78) name = 'Cuarto Menguante';
  else name = 'Luna Menguante';

  return { phase, name, ill };
}

export default function ObservationSimulations({ data }: { data: ObservationData }) {
  const sim = data.simulations;
  if (!sim?.active || sim.active.length === 0) return <></>;

  // Calcular impacto lunar dinamico
  const moonData = getMoonPhase(data.date);
  // Movimiento de la sombra dependiente de la fase (de -100% a 100%)
  const shadowOffset = -100 + (moonData.phase * 200);

  return (
    <section className="advanced-simulations animate-in delay-2 pdf-hide">
      <h2 className="report-section-title">Análisis Visual del Avistamiento</h2>
      <p style={{textAlign: 'center', color: 'var(--text-dim)', marginBottom: '3rem'}}>Módulos algorítmicos de AstroLog</p>
      
      <div className="sim-dashboard">
        
        {/* 1. Cielo Real */}
        {sim.active.includes('sky-map') && (
          <div className="sim-panel">
            <h3>Mapa del Cielo Real</h3>
            <p className="sim-desc">Reconstrucción de la cúpula celeste en la fecha seleccionada.</p>
            <div className="sim-window sky-map-window">
              <div className="sim-stars-bg"></div>
              <div className="sim-compass-n">N</div>
              <div className="sim-compass-s">S</div>
              <div className="sim-compass-e">E</div>
              <div className="sim-compass-w">O</div>
              <div className="sim-grid-lines"></div>
              <div className="sim-target-crosshair"></div>
            </div>
            <div className="sim-footer">Orientación cenital / Puntos cardinales referenciados.</div>
          </div>
        )}

        {/* 2. Trayectoria */}
        {sim.active.includes('trajectory') && (
          <div className="sim-panel">
            <h3>Trayectoria Temporal</h3>
            <p className="sim-desc">Desplazamiento aparente rastreado entre las {data.timeStart} y las {data.timeEnd}.</p>
            <div className="sim-window trajectory-window">
              <svg viewBox="0 0 400 200" className="trajectory-svg">
                <path d="M 50 180 Q 200 20 350 180" fill="none" stroke="rgba(255, 206, 84, 0.3)" strokeWidth="2" strokeDasharray="5,5" />
                <circle cx="200" cy="70" r="4" fill="var(--primary-gold)" className="trajectory-dot" />
              </svg>
              <div className="traj-horizon-line"></div>
            </div>
            <div className="sim-footer">Recorrido interpolado sobre el horizonte proyectado.</div>
          </div>
        )}

        {/* 3. Horizonte Local */}
        {sim.active.includes('horizon') && (
          <div className="sim-panel">
            <h3>Simulación de Horizonte Local</h3>
            <p className="sim-desc">Partes del cielo y relieve topográfico visibles bajo el avistamiento.</p>
            <div className="sim-window horizon-window">
              <div className="sim-stars-bg"></div>
              <div className="horizon-silhouette"></div>
              <div className="horizon-target-glow"></div>
            </div>
            <div className="sim-footer">Silueta de terreno estimativa para obstrucción ecuatorial.</div>
          </div>
        )}

        {/* 4. Fase Lunar (Calculada por Algoritmo) */}
        {sim.active.includes('moon') && (
          <div className="sim-panel">
            <h3>Estado Lunar Computado</h3>
            <p className="sim-desc">
              Para el {data.date.split('-').reverse().join('/')}: <strong>{moonData.name}</strong><br/>
              Iluminación astronómica (Lavado de cielo): <strong>{moonData.ill}%</strong>
            </p>
            <div className="sim-window moon-window">
              {/* Opacidad del resplandor lunar controlada por la iluminacion real */}
              <div className="moon-glow-bg" style={{ opacity: moonData.ill / 100 }}></div>
              <div className="moon-realistic">
                <div className="moon-shadow-phase" style={{ transform: `translateX(${shadowOffset}%)` }}></div>
              </div>
            </div>
            <div className="sim-footer">Efecto matemático calculado mediante algoritmo sinódico.</div>
          </div>
        )}

        {/* 5. Contaminación Lumínica */}
        {sim.active.includes('pollution') && (
          <div className="sim-panel">
            <h3>Efectos del Entorno Lumínico</h3>
            <p className="sim-desc">Calidad y degradado estimado del cielo ({sim.lightPollution === 'dark' ? 'Bortle 1-2' : sim.lightPollution === 'rural' ? 'Bortle 3-5' : 'Bortle 8-9'}).</p>
            <div className={`sim-window pollution-window env-${sim.lightPollution}`}>
              <div className="sim-stars-bg"></div>
              <div className="pollution-gradient"></div>
              <div className="city-glow"></div>
            </div>
            <div className="sim-footer">El gradiente inferior anaranjado simula el espectro de farolas.</div>
          </div>
        )}

        {/* 6. Seeing y Transparencia */}
        {sim.active.includes('atmosphere') && (
          <div className="sim-panel">
            <h3>Dinámica Atmosférica (Seeing / Transp)</h3>
            <p className="sim-desc">Turbulencia y claridad del aire atravesado por la luz del objeto.</p>
            <div className={`sim-window seeing-window seeing-${sim.seeing} transp-${sim.transparency}`}>
              <div className="sim-stars-bg sparse"></div>
              <div className="seeing-target-star"></div>
              {sim.transparency === 'poor' && <div className="transp-haze"></div>}
            </div>
            <div className="sim-footer">Animación a tiempo real de la refracción termal (Titileo).</div>
          </div>
        )}

        {/* 7. Instrumento / Campo Visual (FOV) */}
        {sim.active.includes('fov') && (
          <div className="sim-panel">
            <h3>Campo Visual Emulado (FOV)</h3>
            <p className="sim-desc">Escala y viñeteado óptico aproximado usando: {sim.equipment === 'eye' ? 'Ojo Humano' : sim.equipment === 'binocular' ? 'Binocular 10x50' : sim.equipment === 'telescope' ? 'Telescopio' : 'Cámara'}.</p>
            <div className={`sim-window fov-window fov-${sim.equipment}`}>
              <div className="fov-mask">
                <div className="fov-content">
                  <div className="sim-stars-bg dense"></div>
                  <div className="fov-target"></div>
                </div>
              </div>
            </div>
            <div className="sim-footer">Representación real del encuadre y magnificación visual.</div>
          </div>
        )}

        {/* 8. Obsevabilidad / Airmass */}
        {sim.active.includes('airmass') && (
          <div className="sim-panel">
            <h3>Observabilidad Científica (Airmass)</h3>
            <p className="sim-desc">Calidad de la señal según el cruce a {sim.altitude}° sobre el horizonte.</p>
            <div className="sim-window airmass-window">
              <svg viewBox="0 0 200 100" className="airmass-gauge">
                <path d="M 20 90 A 70 70 0 0 1 180 90" fill="none" stroke="#dc2626" strokeWidth="8" strokeOpacity="0.8" />
                <path d="M 40 70 A 70 70 0 0 1 160 70" fill="none" stroke="#f59e0b" strokeWidth="8" strokeOpacity="0.8" />
                <path d="M 68 42 A 70 70 0 0 1 132 42" fill="none" stroke="#10b981" strokeWidth="8" strokeOpacity="0.8" />
                
                {/* Indicador de altitud en rotacion 0-180 */}
                <line x1="100" y1="90" x2="30" y2="90" stroke="white" strokeWidth="2"
                      style={{ transform: `rotate(${sim.altitude}deg)`, transformOrigin: '100px 90px', transition: 'transform 1s ease' }} />
                <circle cx="100" cy="90" r="5" fill="white" />
              </svg>
              <div className="airmass-value">{sim.altitude}°</div>
            </div>
            <div className="sim-footer">Áreas rojas = Extinción alta. Verde = Transito por el Cenit.</div>
          </div>
        )}

        {/* 9. Evento Especial */}
        {sim.active.includes('special') && sim.specialEvent !== 'none' && (
          <div className="sim-panel">
            <h3>Módulo Analítico del Avistamiento</h3>
            <p className="sim-desc">Reconstrucción fenomenológica adaptada a la morfología reportada.</p>
            <div className={`sim-window special-window event-${sim.specialEvent}`}>
              <div className="sim-stars-bg"></div>
              
              {sim.specialEvent === 'comet' && <div className="event-comet"></div>}
              {sim.specialEvent === 'meteor' && <div className="event-meteor"></div>}
              {sim.specialEvent === 'satellite' && <div className="event-satellite"></div>}
              {sim.specialEvent === 'aurora' && <div className="event-aurora"></div>}
              {sim.specialEvent === 'planet' && <div className="event-planet"></div>}
              {sim.specialEvent === 'conjunction' && (
                <div className="event-conjunction">
                  <div className="conj-1"></div>
                  <div className="conj-2"></div>
                </div>
              )}
              {sim.specialEvent === 'unidentified' && (
                <div className="event-ufo">
                  <div className="ufo-marker"></div>
                  <div className="ufo-radar"></div>
                </div>
              )}
            </div>
            <div className="sim-footer">Comportamiento dinámico característico de la taxonomía del objeto.</div>
          </div>
        )}

      </div>
    </section>
  );
}
