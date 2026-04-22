import { useState, useCallback } from 'react';
import { ObservationData, defaultObservation } from './types';
import ObservationForm from './components/ObservationForm';
import ReportPreview from './components/ReportPreview';
import { generateStandaloneHtml } from './utils/generateHtml';
import { exportPdf } from './utils/exportPdf';

type Tab = 'form' | 'preview';

export default function App() {
  const [data, setData] = useState<ObservationData>({ ...defaultObservation });
  const [activeTab, setActiveTab] = useState<Tab>('form');
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }, []);

  const handleExportHtml = useCallback(() => {
    const html = generateStandaloneHtml(data);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reporte_${data.studentName.replace(/\s+/g, '_') || 'observacion'}.html`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('✓ Reporte HTML descargado');
  }, [data, showToast]);

  const handleExportPdf = useCallback(async () => {
    showToast('Generando PDF...');
    await exportPdf(data);
    showToast('✓ PDF descargado');
  }, [data, showToast]);

  return (
    <>
      <div className="stars-bg" />
      <div className="app-container">
        <header className="app-header">
          <div className="container">
            <div className="app-logo">
              <div className="app-logo-icon">🔭</div>
              <h1>AstroLog</h1>
            </div>

            <nav className="nav-tabs">
              <button
                className={`nav-tab ${activeTab === 'form' ? 'active' : ''}`}
                onClick={() => setActiveTab('form')}
              >
                <span className="material-symbols-rounded">edit_note</span>
                Editor
              </button>
              <button
                className={`nav-tab ${activeTab === 'preview' ? 'active' : ''}`}
                onClick={() => setActiveTab('preview')}
              >
                <span className="material-symbols-rounded">preview</span>
                Vista Previa
              </button>
            </nav>

            <div className="export-buttons">
              <button className="btn" onClick={handleExportHtml}>
                <span className="material-symbols-rounded">code</span>
                HTML
              </button>
              <button className="btn" onClick={handleExportPdf}>
                <span className="material-symbols-rounded">picture_as_pdf</span>
                PDF
              </button>
              <button className="btn btn-primary" onClick={() => {
                setActiveTab('preview');
                handleExportHtml();
              }}>
                <span className="material-symbols-rounded">download</span>
                Exportar
              </button>
            </div>
          </div>
        </header>

        <main className="main-content">
          <div className="container">
            <div style={{ display: activeTab === 'form' ? 'block' : 'none' }}>
              <ObservationForm data={data} onChange={setData} />
            </div>
            <div style={{ 
              display: activeTab === 'preview' ? 'block' : 'block',
              visibility: activeTab === 'preview' ? 'visible' : 'hidden',
              height: activeTab === 'preview' ? 'auto' : '0px',
              overflow: activeTab === 'preview' ? 'visible' : 'hidden'
            }}>
              <ReportPreview data={data} />
            </div>
          </div>
        </main>
      </div>

      {toast && (
        <div className="toast">
          <span className="material-symbols-rounded">check_circle</span>
          {toast}
        </div>
      )}
    </>
  );
}
