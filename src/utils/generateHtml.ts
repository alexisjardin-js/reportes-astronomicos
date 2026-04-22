import React from 'react';
import { renderToString } from 'react-dom/server';
import { ObservationData } from '../types';
import ObservationSimulations from '../components/ObservationSimulations';

function formatDate(dateStr: string): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' });
}

function formatBadgeDate(dateStr: string, location: string): string {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  const formatted = d.toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric' });
  return `${location || '—'} | ${formatted}`;
}

function escapeHtml(unsafe: string): string {
  if (!unsafe) return '';
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function generateStatsHtml(data: ObservationData): string {
  const validStats = data.stats.filter(s => s.label && s.value);
  if (validStats.length === 0) return '';
  return `
    <ul class="stats-list">
      ${validStats.map(s => `
        <li><strong>${escapeHtml(s.label)}:</strong> ${escapeHtml(s.value)}</li>
      `).join('')}
    </ul>`;
}

function generateScreenshotsHtml(data: ObservationData): string {
  if (data.screenshots.length === 0) return '<p style="color: var(--text-dim); font-style: italic;">Sin capturas de pantalla</p>';
  return data.screenshots.map(ss => `
    <p style="font-size: 0.9rem; margin-bottom: 10px; color: var(--text-dim);">Haz clic en la imagen para verla en tamaño completo</p>
    <div class="screenshot-container" onclick="openLightbox(this)">
      <img src="${ss.data}" alt="${escapeHtml(ss.caption)}" />
    </div>
    ${ss.caption ? `<p class="caption">${escapeHtml(ss.caption)}</p>` : ''}
  `).join('');
}

function generateSimulationHtml(data: ObservationData): string {
  // We magically render the entire React advanced simulations subsystem to a static HTML string 
  // without relying on JSX so that esbuild can process this .ts file standalone
  return renderToString(React.createElement(ObservationSimulations, { data: data }));
}

function generateSimulationJs(data: ObservationData): string {
  return '';
}

export function generateStandaloneHtml(data: ObservationData): string {
  return `<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(data.reportTitle)} — ${escapeHtml(data.studentName)}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800&display=swap" rel="stylesheet">
    <style>
        :root {
            --bg-dark: #05070a;
            --card-bg: rgba(255, 255, 255, 0.05);
            --glass-border: rgba(255, 255, 255, 0.1);
            --primary-gold: #ffce54;
            --secondary-gold: #ffb300;
            --text-main: #f5f7fa;
            --text-dim: #aab2bd;
            --accent-blue: #4a9eff;
            --transition-slow: 0.6s cubic-bezier(0.23, 1, 0.32, 1);
        }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            background-color: var(--bg-dark);
            color: var(--text-main);
            font-family: 'Outfit', sans-serif;
            line-height: 1.6;
            overflow-x: hidden;
        }
        .stars-container {
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            z-index: -1;
            background: radial-gradient(ellipse at bottom, #1B2735 0%, #090A0F 100%);
            overflow: hidden;
        }
        .stars-container::after {
            content: ""; position: absolute; top: 0; left: 0;
            width: 200%; height: 200%;
            background-image:
                radial-gradient(2px 2px at 20px 30px, #eee, rgba(0,0,0,0)),
                radial-gradient(2px 2px at 40px 70px, #fff, rgba(0,0,0,0)),
                radial-gradient(2px 2px at 50px 160px, #ddd, rgba(0,0,0,0));
            background-repeat: repeat; background-size: 200px 200px;
            opacity: 0.3; animation: move-stars 100s linear infinite;
        }
        @keyframes move-stars { from { transform: translateY(0); } to { transform: translateY(-50%); } }
        .container { max-width: 1100px; margin: 0 auto; padding: 0 2rem; }
        .hero { padding: 8rem 0 4rem; text-align: center; }
        h1 {
            font-size: 4rem; font-weight: 800; letter-spacing: -0.02em;
            background: linear-gradient(135deg, #fff 0%, var(--primary-gold) 100%);
            -webkit-background-clip: text; -webkit-text-fill-color: transparent;
            margin-bottom: 1rem;
        }
        .subtitle { font-size: 1.5rem; color: var(--text-dim); margin-bottom: 2rem; }
        .badge {
            display: inline-block; padding: 0.5rem 1.5rem;
            background: var(--card-bg); border: 1px solid var(--glass-border);
            backdrop-filter: blur(10px); border-radius: 100px;
            font-weight: 600; color: var(--primary-gold);
            text-transform: uppercase; font-size: 0.85rem; letter-spacing: 0.1em;
        }
        .card {
            background: var(--card-bg); border: 1px solid var(--glass-border);
            backdrop-filter: blur(20px); border-radius: 24px;
            padding: 2.5rem; margin-bottom: 2rem;
            transition: transform 0.3s ease, border-color 0.3s ease;
        }
        .card:hover { border-color: rgba(255, 206, 84, 0.3); }
        .info-grid {
            display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 2rem; margin-top: -3rem; position: relative; z-index: 10;
        }
        .info-item { display: flex; flex-direction: column; }
        .label {
            font-size: 0.8rem; color: var(--text-dim);
            text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.4rem;
        }
        .value { font-size: 1.25rem; font-weight: 600; }
        .section-title { font-size: 2.5rem; margin: 4rem 0 2rem; text-align: center; }

        /* ---------- INJECTED ADVANCED SIMULATIONS CSS ---------- */
        .sim-dashboard { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 2rem; margin-top: 2rem; margin-bottom: 4rem; }
        .sim-panel { background: var(--card-bg); border: 1px solid var(--glass-border); border-radius: 16px; padding: 1.5rem; backdrop-filter: blur(10px); display: flex; flex-direction: column; transition: transform 0.3s ease; }
        .sim-panel:hover { transform: translateY(-5px); border-color: rgba(255, 206, 84, 0.3); }
        .sim-panel h3 { color: var(--primary-gold); margin-bottom: 0.5rem; font-size: 1.2rem; }
        .sim-desc { font-size: 0.85rem; color: var(--text-dim); margin-bottom: 1.5rem; line-height: 1.4; }
        .sim-footer { font-size: 0.75rem; color: rgba(255, 255, 255, 0.4); margin-top: 1rem; text-align: center; font-style: italic; font-weight: 300; }
        .sim-window { background: #020408; height: 200px; border-radius: 12px; position: relative; overflow: hidden; box-shadow: inset 0 0 20px rgba(0,0,0,0.8); flex-grow: 1; }
        .sim-stars-bg { position: absolute; inset: 0; background-image: radial-gradient(1px 1px at 20px 30px, #fff, transparent), radial-gradient(1px 1px at 80px 70px, #eee, transparent), radial-gradient(1px 1px at 150px 180px, #ddd, transparent), radial-gradient(1px 1px at 250px 40px, #fff, transparent), radial-gradient(2px 2px at 300px 100px, #fff, transparent); background-size: 350px 200px; }
        .sparse { opacity: 0.4; } .dense { transform: scale(0.5); opacity: 0.8; }
        .sim-compass-n, .sim-compass-s, .sim-compass-e, .sim-compass-w { position: absolute; font-size: 0.7rem; color: rgba(255,0,0,0.6); font-weight: bold; }
        .sim-compass-n { top: 5px; left: 50%; transform: translateX(-50%); } .sim-compass-s { bottom: 5px; left: 50%; transform: translateX(-50%); }
        .sim-compass-e { right: 5px; top: 50%; transform: translateY(-50%); } .sim-compass-w { left: 5px; top: 50%; transform: translateY(-50%); }
        .sim-grid-lines { position: absolute; inset: 0; background-image: linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px); background-size: 40px 40px; border-radius: 50%; transform: scale(0.9); border: 1px solid rgba(255,255,255,0.1); }
        .sim-target-crosshair { position: absolute; top: 40%; left: 60%; width: 20px; height: 20px; border: 1px dashed var(--primary-gold); border-radius: 50%; animation: pulse-crosshair 2s infinite; }
        @keyframes pulse-crosshair { 0%, 100% { transform: scale(1); opacity: 0.5; } 50% { transform: scale(1.3); opacity: 1; } }
        .trajectory-window { display: flex; align-items: center; justify-content: center; } .trajectory-svg { width: 100%; height: 100%; position: absolute; z-index: 2;}
        .traj-horizon-line { position: absolute; bottom: 10px; width: 100%; height: 2px; background: rgba(255,255,255,0.2); }
        .trajectory-dot { animation: move-traj 4s cubic-bezier(0.4, 0, 0.2, 1) infinite alternate; }
        @keyframes move-traj { 0% { cx: 50; cy: 180; } 50% { cx: 200; cy: 20; } 100% { cx: 350; cy: 180; } }
        .horizon-silhouette { position: absolute; bottom: 0; width: 100%; height: 60px; background: black; clip-path: polygon(0 100%, 0 60%, 10% 40%, 25% 55%, 40% 30%, 55% 50%, 75% 20%, 90% 40%, 100% 30%, 100% 100%); z-index: 3; }
        .horizon-target-glow { position: absolute; bottom: 45px; left: 30%; width: 10px; height: 10px; background: var(--primary-gold); border-radius: 50%; box-shadow: 0 0 20px 5px var(--primary-gold); z-index: 2; animation: pulse-crosshair 3s infinite; }
        .moon-glow-bg { position: absolute; inset: 0; background: radial-gradient(circle at 70% 30%, rgba(200,220,255,0.2) 0%, transparent 60%); }
        .moon-realistic { position: absolute; top: 15%; right: 20%; width: 60px; height: 60px; background: #e2e8f0; border-radius: 50%; box-shadow: 0 0 30px rgba(255,255,255,0.3); overflow: hidden; }
        .moon-shadow-phase { position: absolute; inset: 0; background: rgba(0,0,0,0.85); border-radius: 50%; transform: translateX(30%); }
        .pollution-gradient { position: absolute; inset: 0; }
        .env-dark .pollution-gradient { background: transparent; } .env-rural .pollution-gradient { background: linear-gradient(to top, rgba(210,150,50,0.1), transparent 50%); } .env-urban .pollution-gradient { background: linear-gradient(to top, rgba(230,120,30,0.4), transparent 80%); }
        .env-urban .sim-stars-bg { opacity: 0.15; } .city-glow { position: absolute; bottom: -20px; left: 10%; right: 10%; height: 40px; background: #ffaa00; filter: blur(20px); opacity: 0; }
        .env-urban .city-glow { opacity: 0.5; } .env-rural .city-glow { opacity: 0.1; }
        .seeing-target-star { position: absolute; top: 50%; left: 50%; width: 6px; height: 6px; background: white; border-radius: 50%; transform: translate(-50%, -50%); }
        .seeing-excellent .seeing-target-star { box-shadow: 0 0 8px white; } .seeing-average .seeing-target-star { animation: seeing-avg 0.5s infinite alternate; } .seeing-poor .seeing-target-star { animation: seeing-poor 0.08s infinite alternate; filter: blur(2px); }
        @keyframes seeing-avg { 0% { transform: translate(-50%, -50%) scale(0.8); opacity: 0.7; } 100% { transform: translate(-50%, -50%) scale(1.2); opacity: 1; } }
        @keyframes seeing-poor { 0% { transform: translate(-52%, -48%) scale(0.5); opacity: 0.4; } 100% { transform: translate(-48%, -52%) scale(2.5); opacity: 1; } }
        .transp-poor .transp-haze { position: absolute; inset: 0; background: rgba(200,180,150,0.1); backdrop-filter: blur(2px); }
        .fov-window { display: flex; align-items: center; justify-content: center; } .fov-mask { width: 100%; height: 100%; position: relative; background: black; display: flex; align-items: center; justify-content: center; }
        .fov-content { background: #05070a; position: relative; display: flex; align-items: center; justify-content: center; overflow: hidden; }
        .fov-eye .fov-content { width: 100%; height: 100%; } .fov-binocular .fov-content { width: 160px; height: 110px; border-radius: 55px; border: 20px solid #111; box-shadow: inset 0 0 15px rgba(0,0,0,0.8); }
        .fov-telescope .fov-content { width: 130px; height: 130px; border-radius: 50%; border: 35px solid #0a0a0a; box-shadow: inset 0 0 20px rgba(0,0,0,0.9); }
        .fov-camera .fov-content { width: 160px; height: 100px; border: 4px solid #333; } .fov-target { width: 4px; height: 4px; background: #4a9eff; position: absolute; border-radius: 50%; box-shadow: 0 0 10px #4a9eff; }
        .airmass-gauge { width: 100%; height: 100%; position: absolute; bottom: -20px; } .airmass-value { position: absolute; bottom: 10px; width: 100%; text-align: center; font-size: 1.5rem; font-weight: bold; color: var(--primary-gold); }
        .event-comet { position: absolute; top: 40%; left: 30%; width: 4px; height: 4px; background: #fff; border-radius: 50%; box-shadow: 0 0 10px #fff; }
        .event-comet::after { content: ''; position: absolute; top: 50%; left: 100%; width: 80px; height: 25px; background: linear-gradient(to right, rgba(200,255,255,0.7), transparent); transform: translateY(-50%) rotate(-15deg); transform-origin: left center; filter: blur(3px); }
        .event-meteor { position: absolute; top: 0; left: 80%; width: 120px; height: 2px; background: linear-gradient(to left, #fff, transparent); transform: rotate(45deg); animation: meteor-fall 3s infinite; opacity: 0; }
        @keyframes meteor-fall { 0% { transform: rotate(45deg) translateX(0); opacity: 1; } 15% { transform: rotate(45deg) translateX(-150px); opacity: 0; } 100% { opacity: 0; } }
        .event-satellite { position: absolute; top: 80%; left: 0; width: 3px; height: 3px; background: #4a9eff; border-radius: 50%; box-shadow: 0 0 5px #4a9eff; animation: sat-move 8s linear infinite; }
        @keyframes sat-move { 100% { transform: translate(300px, -150px); } }
        .event-aurora { position: absolute; bottom: 0; width: 100%; height: 120px; background: linear-gradient(to top, rgba(0,255,100,0.2), transparent); mix-blend-mode: screen; filter: blur(15px); animation: aurora-pulse 4s infinite alternate ease-in-out; }
        @keyframes aurora-pulse { 0% { transform: scaleY(1); opacity: 0.6; } 100% { transform: scaleY(1.3); opacity: 1; } }
        .event-planet { position: absolute; top: 50%; left: 50%; width: 6px; height: 6px; background: #ffccaa; border-radius: 50%; box-shadow: 0 0 15px #ffccaa; }
        .event-conjunction .conj-1 { position: absolute; top: 45%; left: 45%; width: 4px; height: 4px; background: #fff; border-radius: 50%; box-shadow: 0 0 8px #fff; } .event-conjunction .conj-2 { position: absolute; top: 48%; left: 48%; width: 5px; height: 5px; background: #ffb300; border-radius: 50%; box-shadow: 0 0 10px #ffb300; }
        .event-ufo .ufo-marker { position: absolute; top: 30%; left: 40%; width: 10px; height: 4px; background: #00ffcc; border-radius: 50%; box-shadow: 0 0 20px #00ffcc; animation: ufo-hover 2s infinite alternate; }
        .event-ufo .ufo-radar { position: absolute; top: 30%; left: 40%; width: 40px; height: 40px; border: 1px solid rgba(0,255,200,0.5); border-radius: 50%; transform: translate(-40%, -40%); animation: radar 1.5s infinite; }
        @keyframes ufo-hover { 100% { transform: translate(30px, -5px) rotate(10deg); } }
        @keyframes radar { 100% { transform: translate(-40%, -40%) scale(2.5); opacity: 0; } }
        /* -------------------------------------------------------- */

        @media print {
            .card, .evidence-card, .screenshot-container, .info-grid, .sim-panel { 
                page-break-inside: avoid !important; break-inside: avoid !important;
            }
        }
        input[type=range] { width: 100%; margin: 2rem 0; accent-color: var(--primary-gold); cursor: pointer; }
        .time-readout { display: flex; justify-content: space-between; font-weight: 600; color: var(--primary-gold); }
        .grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(400px, 1fr)); gap: 2rem; }
        .stats-list { list-style: none; margin-top: 1.5rem; }
        .stats-list li {
            padding: 0.8rem 0; border-bottom: 1px solid var(--glass-border);
            display: flex; justify-content: space-between;
        }
        .screenshot-container {
            width: 100%; border-radius: 12px; overflow: hidden;
            margin: 1.5rem 0; border: 2px solid var(--glass-border);
            cursor: zoom-in; transition: border-color 0.3s ease;
        }
        .screenshot-container:hover { border-color: var(--primary-gold); }
        .screenshot-container img {
            width: 70%; margin: 0 auto; height: auto; display: block;
            transition: transform 0.5s ease;
        }
        .screenshot-container:hover img { transform: scale(1.05); }
        .caption { font-size: 0.85rem; color: var(--text-dim); font-style: italic; text-align: center; }
        .cta-card {
            text-align: center;
            background: linear-gradient(135deg, rgba(255, 206, 84, 0.1) 0%, rgba(74, 158, 255, 0.05) 100%);
            border: 1px solid rgba(255, 206, 84, 0.2);
            padding: 4rem; border-radius: 32px; margin: 4rem 0;
        }
        .email-box {
            margin-top: 2rem; display: inline-flex; align-items: center; gap: 1rem;
            background: rgba(0,0,0,0.3); padding: 1rem 2rem; border-radius: 100px;
        }
        .email-link {
            color: var(--primary-gold); text-decoration: none;
            font-weight: 700; font-size: 1.2rem;
            transition: letter-spacing 0.3s ease;
        }
        .email-link:hover { letter-spacing: 0.05em; text-decoration: underline; }
        .animate-up {
            opacity: 0; transform: translateY(30px);
            transition: opacity 0.8s var(--transition-slow), transform 0.8s var(--transition-slow);
        }
        .animate-up.visible { opacity: 1; transform: translateY(0); }
        footer {
            text-align: center; padding: 4rem; color: var(--text-dim);
            font-size: 0.9rem; border-top: 1px solid var(--glass-border);
        }
        .hero .author-tag {
            margin-top: 1.5rem; font-size: 1.1rem; color: var(--text-dim); font-weight: 400;
        }
        .hero .author-tag strong {
            color: var(--primary-gold); font-weight: 600; margin-left: 0.5rem;
        }
        .modal {
            display: none; position: fixed; z-index: 1000; padding: 2rem;
            left: 0; top: 0; width: 100%; height: 100%;
            background-color: rgba(0,0,0,0.95); backdrop-filter: blur(10px);
            cursor: zoom-out; justify-content: center; align-items: center;
        }
        .modal img {
            max-width: 95%; max-height: 95%; border-radius: 8px;
            box-shadow: 0 0 50px rgba(0,0,0,0.5); animation: zoomIn 0.3s ease;
        }
        @keyframes zoomIn { from { transform: scale(0.9); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        @media (max-width: 768px) {
            h1 { font-size: 2.5rem; }
            .eclipse-interactive { flex-direction: column; padding: 2rem; gap: 2rem; }
            .grid-2 { grid-template-columns: 1fr; }
        }
    </style>
</head>
<body>
    <div class="stars-container"></div>

    <header class="hero">
        <div class="container">
            <h1 class="animate-up">${escapeHtml(data.reportTitle)}</h1>
            <p class="subtitle animate-up" style="transition-delay: 0.2s;">${escapeHtml(data.reportSubtitle)}</p>
            <div class="badge animate-up" style="transition-delay: 0.4s;">${formatBadgeDate(data.date, data.location)}</div>
            <div class="author-tag animate-up" style="transition-delay: 0.5s;">Alumno: <strong>${escapeHtml(data.studentName)}</strong></div>
        </div>
    </header>

    <main class="container">
        <section class="card info-grid animate-up" style="transition-delay: 0.6s;">
            <div class="info-item">
                <span class="label">Ubicación</span>
                <span class="value">${escapeHtml(data.location || '—')}</span>
            </div>
            <div class="info-item">
                <span class="label">Fecha</span>
                <span class="value">${formatDate(data.date)}</span>
            </div>
            <div class="info-item">
                <span class="label">Intervalo de Tiempo</span>
                <span class="value">${data.timeStart} h — ${data.timeEnd} h</span>
            </div>
            <div class="info-item">
                <span class="label">Objeto Observado</span>
                <span class="value">${escapeHtml(data.observedObject || '—')}</span>
            </div>
        </section>

        ${generateSimulationHtml(data)}

        <section class="description-section">
            <div class="grid-2">
                <div class="card animate-up">
                    <h3>Descripción del Evento</h3>
                    ${data.phenomenonDescription
                      ? data.phenomenonDescription.split('\n').map(p => `<p>${escapeHtml(p)}</p>`).join('')
                      : '<p><em>Sin descripción.</em></p>'
                    }
                    ${generateStatsHtml(data)}
                </div>
                <div class="card evidence-card animate-up">
                    <h3>Captura de Pantalla (Evidencia)</h3>
                    ${generateScreenshotsHtml(data)}
                </div>
            </div>
        </section>

        ${data.professorEmail ? `
        <div class="cta-card animate-up">
            <h2>Entrega del Trabajo</h2>
            <p>Enviar este reporte al profesor</p>
            <div class="email-box">
                <span>📧</span>
                <a href="mailto:${escapeHtml(data.professorEmail)}" class="email-link">${escapeHtml(data.professorEmail)}</a>
            </div>
        </div>` : ''}
    </main>

    <footer>
        <p>Generado con AstroLog — Registro de Observaciones Astronómicas</p>
        <p>${escapeHtml(data.studentName)} • ${formatDate(data.date)}</p>
    </footer>

    <div class="modal" id="lightbox" onclick="closeLightbox()">
        <img id="lightbox-img" src="" alt="Vista completa" />
    </div>

    <script>
        // Scroll animations
        var animEls = document.querySelectorAll('.animate-up');
        var observer = new IntersectionObserver(function(entries) {
            entries.forEach(function(entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, { threshold: 0.1 });
        animEls.forEach(function(el) { observer.observe(el); });

        // Lightbox
        function openLightbox(container) {
            var img = container.querySelector('img');
            var modal = document.getElementById('lightbox');
            var modalImg = document.getElementById('lightbox-img');
            modalImg.src = img.src;
            modal.style.display = 'flex';
        }
        function closeLightbox() {
            document.getElementById('lightbox').style.display = 'none';
        }
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') closeLightbox();
        });

        ${generateSimulationJs(data)}
    </script>
</body>
</html>`;
}
