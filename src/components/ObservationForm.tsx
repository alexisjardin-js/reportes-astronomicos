import { useCallback } from 'react';
import { ObservationData, Stat, Screenshot } from '../types';

interface Props {
  data: ObservationData;
  onChange: (data: ObservationData) => void;
}

export default function ObservationForm({ data, onChange }: Props) {
  const update = useCallback(
    (patch: Partial<ObservationData>) => onChange({ ...data, ...patch }),
    [data, onChange]
  );

  const updateStat = (index: number, field: keyof Stat, value: string) => {
    const stats = [...data.stats];
    stats[index] = { ...stats[index], [field]: value };
    update({ stats });
  };

  const addStat = () => {
    update({ stats: [...data.stats, { label: '', value: '' }] });
  };

  const removeStat = (index: number) => {
    update({ stats: data.stats.filter((_, i) => i !== index) });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const result = ev.target?.result as string;
        const newScreenshot: Screenshot = {
          data: result,
          caption: file.name.replace(/\.[^.]+$/, ''),
          fileName: file.name,
        };
        onChange({
          ...data,
          screenshots: [...data.screenshots, newScreenshot],
        });
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const updateScreenshotCaption = (index: number, caption: string) => {
    const screenshots = [...data.screenshots];
    screenshots[index] = { ...screenshots[index], caption };
    update({ screenshots });
  };

  const removeScreenshot = (index: number) => {
    update({ screenshots: data.screenshots.filter((_, i) => i !== index) });
  };

  const formatDateDisplay = (dateStr: string) => {
    if (!dateStr) return '';
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  return (
    <div className="form-grid animate-in">
      {/* ─── Encabezado ─── */}
      <div className="form-section">
        <h3 className="form-section-title">
          <span className="material-symbols-rounded">badge</span>
          Información General
        </h3>
        <div className="form-group">
          <label className="form-label">Título del reporte</label>
          <input
            className="form-input"
            value={data.reportTitle}
            onChange={e => update({ reportTitle: e.target.value })}
            placeholder="Ej: Reporte de Observación Astronómica"
          />
        </div>
        <div className="form-group">
          <label className="form-label">Subtítulo</label>
          <input
            className="form-input"
            value={data.reportSubtitle}
            onChange={e => update({ reportSubtitle: e.target.value })}
            placeholder="Ej: Trabajo Práctico 1: Simulación en Stellarium"
          />
        </div>
        <div className="form-group">
          <label className="form-label">Nombre del alumno</label>
          <input
            className="form-input"
            value={data.studentName}
            onChange={e => update({ studentName: e.target.value })}
            placeholder="Tu nombre completo"
          />
        </div>
      </div>

      {/* ─── Observación ─── */}
      <div className="form-section">
        <h3 className="form-section-title">
          <span className="material-symbols-rounded">location_on</span>
          Datos de la Observación
        </h3>
        <div className="form-group">
          <label className="form-label">Ubicación</label>
          <input
            className="form-input"
            value={data.location}
            onChange={e => update({ location: e.target.value })}
            placeholder="Ej: Mar del Plata, Argentina"
          />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Fecha</label>
            <input
              type="date"
              className="form-input"
              value={data.date}
              onChange={e => update({ date: e.target.value })}
            />
            {data.date && (
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                {formatDateDisplay(data.date)}
              </span>
            )}
          </div>
          <div className="form-group">
            <label className="form-label">Objeto observado</label>
            <input
              className="form-input"
              value={data.observedObject}
              onChange={e => update({ observedObject: e.target.value })}
              placeholder="Ej: El Sol"
            />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Hora inicio</label>
            <input
              type="time"
              className="form-input"
              value={data.timeStart}
              onChange={e => update({ timeStart: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Hora fin</label>
            <input
              type="time"
              className="form-input"
              value={data.timeEnd}
              onChange={e => update({ timeEnd: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* ─── Fenómeno ─── */}
      <div className="form-section full-width">
        <h3 className="form-section-title">
          <span className="material-symbols-rounded">auto_awesome</span>
          Fenómeno Observado
        </h3>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Título del fenómeno</label>
            <input
              className="form-input"
              value={data.phenomenonTitle}
              onChange={e => update({ phenomenonTitle: e.target.value })}
              placeholder="Ej: Fenómeno Observado"
            />
          </div>
          {/* Advanced Configurations */}
          <div style={{ marginTop: '2rem', padding: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: '12px', gridColumn: '1 / -1' }}>
            <h4 style={{ marginBottom: '1rem', color: 'var(--primary-gold)' }}>Módulos de Simulación Visual</h4>
            
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
              {[
                { id: 'sky-map', label: 'Cielo Real' },
                { id: 'trajectory', label: 'Trayectoria' },
                { id: 'horizon', label: 'Horizonte Local' },
                { id: 'moon', label: 'Fase Lunar' },
                { id: 'pollution', label: 'Contaminación Lumínica' },
                { id: 'atmosphere', label: 'Seeing & Transparencia' },
                { id: 'fov', label: 'Campo Visual (FOV)' },
                { id: 'airmass', label: 'Altura/Airmass' },
                { id: 'special', label: 'Evento Especial' }
              ].map((sim) => (
                <label key={sim.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', background: 'var(--bg-dark)', padding: '0.5rem 1rem', borderRadius: '100px', border: '1px solid var(--glass-border)' }}>
                  <input
                    type="checkbox"
                    checked={data.simulations?.active.includes(sim.id) || false}
                    onChange={(e) => {
                      const active = e.target.checked
                        ? [...(data.simulations?.active || []), sim.id]
                        : (data.simulations?.active || []).filter(id => id !== sim.id);
                      update({ simulations: { ...data.simulations, active } as any });
                    }}
                    style={{ accentColor: 'var(--primary-gold)' }}
                  />
                  <span style={{ fontSize: '0.9rem' }}>{sim.label}</span>
                </label>
              ))}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" style={{ opacity: data.simulations?.active.includes('pollution') ? 1 : 0.5 }}>Contaminación Lumínica</label>
                <select
                  className="form-select"
                  disabled={!data.simulations?.active.includes('pollution')}
                  value={data.simulations?.lightPollution}
                  onChange={e => update({ simulations: { ...data.simulations, lightPollution: e.target.value } as any })}
                >
                  <option value="dark">Sitio Oscuro (Bortle 1-2)</option>
                  <option value="rural">Cielo Rural (Bortle 3-5)</option>
                  <option value="urban">Cielo Urbano (Bortle 6-9)</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" style={{ opacity: data.simulations?.active.includes('atmosphere') ? 1 : 0.5 }}>Seeing (Estabilidad)</label>
                <select
                  className="form-select"
                  disabled={!data.simulations?.active.includes('atmosphere')}
                  value={data.simulations?.seeing}
                  onChange={e => update({ simulations: { ...data.simulations, seeing: e.target.value } as any })}
                >
                  <option value="excellent">Excelente (Fijo)</option>
                  <option value="average">Promedio (Leve titileo)</option>
                  <option value="poor">Malo (Borrosa)</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" style={{ opacity: data.simulations?.active.includes('fov') ? 1 : 0.5 }}>Instrumento (FOV)</label>
                <select
                  className="form-select"
                  disabled={!data.simulations?.active.includes('fov')}
                  value={data.simulations?.equipment}
                  onChange={e => update({ simulations: { ...data.simulations, equipment: e.target.value } as any })}
                >
                  <option value="eye">Ojo Desnudo</option>
                  <option value="binocular">Binoculares (10x50)</option>
                  <option value="telescope">Telescopio</option>
                  <option value="camera">Cámara DLSR</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" style={{ opacity: data.simulations?.active.includes('airmass') ? 1 : 0.5 }}>Altitud Observada (°)</label>
                <input
                  type="number"
                  min="0" max="90"
                  className="form-input"
                  disabled={!data.simulations?.active.includes('airmass')}
                  value={data.simulations?.altitude || 0}
                  onChange={e => update({ simulations: { ...data.simulations, altitude: Number(e.target.value) } as any })}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" style={{ opacity: data.simulations?.active.includes('special') ? 1 : 0.5 }}>Evento Especial Observado</label>
                <select
                  className="form-select"
                  disabled={!data.simulations?.active.includes('special')}
                  value={data.simulations?.specialEvent}
                  onChange={e => update({ simulations: { ...data.simulations, specialEvent: e.target.value } as any })}
                >
                  <option value="none">Sin evento</option>
                  <option value="unidentified">No Identificado (UFO)</option>
                  <option value="satellite">Satélite / ISS</option>
                  <option value="meteor">Meteoro / Bólido</option>
                  <option value="comet">Cometa</option>
                  <option value="planet">Planeta Brillante</option>
                  <option value="conjunction">Conjunción Planetaria</option>
                  <option value="aurora">Aurora Boreal/Austral</option>
                </select>
              </div>
            </div>
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Descripción del evento</label>
          <textarea
            className="form-textarea"
            value={data.phenomenonDescription}
            onChange={e => update({ phenomenonDescription: e.target.value })}
            placeholder="Describe lo que observaste durante el fenómeno astronómico..."
          />
        </div>
      </div>

      {/* ─── Estadísticas ─── */}
      <div className="form-section">
        <h3 className="form-section-title">
          <span className="material-symbols-rounded">analytics</span>
          Estadísticas
        </h3>
        <div className="stats-editor">
          {data.stats.map((stat, i) => (
            <div className="stat-row" key={i}>
              <input
                className="form-input"
                value={stat.label}
                onChange={e => updateStat(i, 'label', e.target.value)}
                placeholder="Etiqueta"
              />
              <input
                className="form-input"
                value={stat.value}
                onChange={e => updateStat(i, 'value', e.target.value)}
                placeholder="Valor"
              />
              <button className="btn-icon" onClick={() => removeStat(i)} title="Eliminar">
                <span className="material-symbols-rounded" style={{ fontSize: '1rem' }}>close</span>
              </button>
            </div>
          ))}
          <button className="btn-icon add" onClick={addStat} title="Agregar estadística" style={{ alignSelf: 'center', width: '100%', borderRadius: 'var(--radius-sm)', height: '40px' }}>
            <span className="material-symbols-rounded" style={{ fontSize: '1rem' }}>add</span>
          </button>
        </div>
      </div>

      {/* ─── Entrega ─── */}
      <div className="form-section">
        <h3 className="form-section-title">
          <span className="material-symbols-rounded">mail</span>
          Entrega
        </h3>
        <div className="form-group">
          <label className="form-label">Email del profesor</label>
          <input
            type="email"
            className="form-input"
            value={data.professorEmail}
            onChange={e => update({ professorEmail: e.target.value })}
            placeholder="profesor@universidad.edu"
          />
        </div>
      </div>

      {/* ─── Screenshots ─── */}
      <div className="form-section full-width">
        <h3 className="form-section-title">
          <span className="material-symbols-rounded">photo_camera</span>
          Capturas de Pantalla (Evidencia)
        </h3>
        <div className="upload-zone">
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleImageUpload}
          />
          <span className="material-symbols-rounded">cloud_upload</span>
          <p>Arrastra imágenes aquí o <span>haz clic para seleccionar</span></p>
          <p style={{ fontSize: '0.8rem', marginTop: '0.5rem', color: 'var(--text-muted)' }}>
            Las imágenes se embeddan en base64 en el reporte final
          </p>
        </div>
        {data.screenshots.length > 0 && (
          <div className="screenshots-grid">
            {data.screenshots.map((ss, i) => (
              <div className="screenshot-card" key={i}>
                <img src={ss.data} alt={ss.caption} />
                <button className="screenshot-remove" onClick={() => removeScreenshot(i)}>
                  <span className="material-symbols-rounded" style={{ fontSize: '0.9rem' }}>close</span>
                </button>
                <div className="screenshot-card-footer">
                  <input
                    value={ss.caption}
                    onChange={e => updateScreenshotCaption(i, e.target.value)}
                    placeholder="Caption..."
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
