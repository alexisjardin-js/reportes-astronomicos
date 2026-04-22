import { useState } from 'react';
import { ObservationData } from '../types';
import ObservationSimulations from './ObservationSimulations';
import Lightbox from './Lightbox';

interface Props {
  data: ObservationData;
}

export default function ReportPreview({ data }: Props) {
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '—';
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  const formatBadgeDate = (dateStr: string) => {
    if (!dateStr) return '';
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const hasContent = data.studentName || data.location || data.phenomenonDescription;

  if (!hasContent) {
    return (
      <div className="empty-state animate-in">
        <span className="material-symbols-rounded">description</span>
        <h3>Nada que mostrar aún</h3>
        <p>Completa el formulario para ver la vista previa del reporte</p>
      </div>
    );
  }

  return (
    <div className="report-preview" id="report-preview">
      {/* Hero */}
      <header className="report-hero animate-in">
        <h1>{data.reportTitle || 'Reporte de Observación'}</h1>
        <p className="report-subtitle">{data.reportSubtitle}</p>
        <div className="report-badge">
          {data.location || '—'} | {formatBadgeDate(data.date)}
        </div>
        <div className="report-author">
          Alumno: <strong>{data.studentName || '—'}</strong>
        </div>
      </header>

      {/* Info Grid */}
      <section className="report-info-grid animate-in delay-1 pdf-avoid-break">
        <div className="report-info-item">
          <div className="label">Ubicación</div>
          <div className="value">{data.location || '—'}</div>
        </div>
        <div className="report-info-item">
          <div className="label">Fecha</div>
          <div className="value">{formatDate(data.date)}</div>
        </div>
        <div className="report-info-item">
          <div className="label">Intervalo de Tiempo</div>
          <div className="value">{data.timeStart} h — {data.timeEnd} h</div>
        </div>
        <div className="report-info-item">
          <div className="label">Objeto Observado</div>
          <div className="value">{data.observedObject || '—'}</div>
        </div>
      </section>

      <ObservationSimulations data={data} />

      {/* Description + Evidence */}
      <section className="animate-in delay-3">
        <div className="report-grid-2">
          {/* Description Card */}
          <div className="report-card pdf-avoid-break">
            <h3>Descripción del Evento</h3>
            {data.phenomenonDescription ? (
              data.phenomenonDescription.split('\n').map((p, i) => (
                <p key={i}>{p}</p>
              ))
            ) : (
              <p style={{ fontStyle: 'italic' }}>Sin descripción aún...</p>
            )}

            {data.stats.some(s => s.label && s.value) && (
              <ul className="report-stats-list">
                {data.stats.filter(s => s.label && s.value).map((stat, i) => (
                  <li key={i}>
                    <strong>{stat.label}:</strong>
                    <span>{stat.value}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Evidence Card */}
          <div className="report-card pdf-avoid-break">
            <h3>Captura de Pantalla (Evidencia)</h3>
            {data.screenshots.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                <span className="material-symbols-rounded" style={{ fontSize: '2rem', display: 'block', marginBottom: '0.5rem' }}>image</span>
                <p style={{ fontSize: '0.85rem' }}>Sin capturas de pantalla</p>
              </div>
            ) : (
              data.screenshots.map((ss, i) => (
                <div key={i}>
                  <p style={{ fontSize: '0.9rem', marginBottom: '0.5rem', color: 'var(--text-dim)' }}>
                    Haz clic en la imagen para verla en tamaño completo
                  </p>
                  <div
                    className="report-screenshot"
                    onClick={() => setLightboxSrc(ss.data)}
                  >
                    <img src={ss.data} alt={ss.caption} />
                  </div>
                  {ss.caption && <p className="report-caption">{ss.caption}</p>}
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Submission */}
      {data.professorEmail && (
        <section className="report-cta animate-in delay-4">
          <h2>Entrega del Trabajo</h2>
          <p>Enviar este reporte al profesor</p>
          <div className="email-box">
            <span className="material-symbols-rounded">mail</span>
            <a href={`mailto:${data.professorEmail}`} className="email-link">
              {data.professorEmail}
            </a>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="report-footer">
        <p>Generado con AstroLog — Registro de Observaciones Astronómicas</p>
        <p style={{ marginTop: '0.5rem' }}>
          {data.studentName} • {formatDate(data.date)}
        </p>
      </footer>

      {/* Lightbox */}
      {lightboxSrc && (
        <Lightbox src={lightboxSrc} onClose={() => setLightboxSrc(null)} />
      )}
    </div>
  );
}
