export interface Stat {
  label: string;
  value: string;
}

export interface Screenshot {
  data: string;       // base64 data URL
  caption: string;
  fileName: string;
}

export interface ObservationData {
  // Header
  reportTitle: string;
  reportSubtitle: string;
  studentName: string;

  // Info grid
  location: string;
  date: string;
  timeStart: string;
  timeEnd: string;
  observedObject: string;

  // Phenomenon
  phenomenonTitle: string;
  phenomenonDescription: string;

  // Stats
  stats: Stat[];

  // Evidence
  screenshots: Screenshot[];

  // Submission
  professorEmail: string;

  // Configuration for new advanced simulation blocks
  simulations: {
    active: string[]; // 'sky-map', 'trajectory', 'horizon', 'moon', 'pollution', 'atmosphere', 'fov', 'airmass', 'special'
    lightPollution: 'dark' | 'rural' | 'urban';
    seeing: 'excellent' | 'average' | 'poor';
    transparency: 'excellent' | 'average' | 'poor';
    equipment: 'eye' | 'binocular' | 'telescope' | 'camera';
    altitude: number; // 0 to 90 degrees
    specialEvent: 'comet' | 'planet' | 'conjunction' | 'meteor' | 'satellite' | 'aurora' | 'unidentified' | 'none';
  };
}

export const defaultObservation: ObservationData = {
  reportTitle: 'Reporte de Avistamiento',
  reportSubtitle: 'Análisis de condiciones y trayectoria',
  studentName: '',
  location: '',
  date: new Date().toISOString().split('T')[0],
  timeStart: '22:00',
  timeEnd: '23:30',
  observedObject: 'Objeto Desconocido',
  phenomenonTitle: 'Análisis del Avistamiento',
  phenomenonDescription: '',
  stats: [
    { label: 'Magnitud Est.', value: '' },
    { label: 'Elevación Max', value: '' },
    { label: 'Azimut', value: '' },
    { label: 'Coloración', value: '' },
  ],
  screenshots: [],
  professorEmail: '',
  simulations: {
    active: ['sky-map', 'horizon', 'special'],
    lightPollution: 'rural',
    seeing: 'average',
    transparency: 'average',
    equipment: 'eye',
    altitude: 45,
    specialEvent: 'unidentified'
  }
};
