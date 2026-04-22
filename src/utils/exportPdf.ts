import html2pdf from 'html2pdf.js';
import { ObservationData } from '../types';

export async function exportPdf(data: ObservationData): Promise<void> {
  const sourceElement = document.getElementById('report-preview');
  if (!sourceElement) {
    alert('No se pudo ubicar el reporte en pantalla. Asegúrate de que el reporte esté generado.');
    return;
  }

  // Clone the visual layout
  const clonedElement = sourceElement.cloneNode(true) as HTMLElement;
  
  // Create an invisible container for rendering
  const printWrapper = document.createElement('div');
  printWrapper.className = 'app-container print-only-container';
  printWrapper.style.position = 'fixed';
  printWrapper.style.left = '-9999px';
  printWrapper.style.top = '0';
  printWrapper.style.width = '1100px'; 
  printWrapper.style.background = 'radial-gradient(ellipse at bottom, #1B2735 0%, #05070a 100%)';
  printWrapper.style.color = '#f5f7fa';
  
  // Create a stars background within the clone
  const starsBg = document.createElement('div');
  starsBg.className = 'stars-bg';
  starsBg.style.position = 'absolute';
  starsBg.style.zIndex = '0';
  printWrapper.appendChild(starsBg);

  // Styling for the cloned element to ensure it's visible to the canvas engine
  clonedElement.style.padding = '60px 40px';
  clonedElement.style.position = 'relative';
  clonedElement.style.zIndex = '1';
  clonedElement.style.visibility = 'visible';
  clonedElement.style.display = 'block';
  clonedElement.style.height = 'auto';
  clonedElement.style.maxWidth = '1000px';
  clonedElement.style.margin = '0 auto';

  printWrapper.appendChild(clonedElement);
  document.body.appendChild(printWrapper);

  // Remove elements that shouldn't be in the PDF (interactive simulations)
  const simNodes = clonedElement.querySelectorAll('.pdf-hide');
  simNodes.forEach(node => node.remove());

  // Wait for resources to load and layout to stabilize
  await new Promise(resolve => setTimeout(resolve, 800));

  try {
    const opt = {
      margin:       0,
      filename:     `reporte_${data.studentName.replace(/\s+/g, '_') || 'observacion'}.pdf`,
      image:        { type: 'jpeg', quality: 1.0 },
      html2canvas:  { 
        scale: 2, 
        useCORS: true, 
        backgroundColor: '#05070a',
        windowWidth: 1100,
        logging: false
      },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak:    { mode: ['css', 'legacy'], avoid: ['.report-card', '.report-info-grid', '.screenshot-container', 'header'] }
    };

    await html2pdf().set(opt).from(printWrapper).save();
    
  } catch (err) {
    console.error('Error generating PDF:', err);
    alert('Error al generar el documento PDF.');
  } finally {
    document.body.removeChild(printWrapper);
  }
}
