import { useEffect, useState } from 'react';
import logoHospital from '../Logos/logo_SC.png';

type Lang = 'ca' | 'es';
type CalculatorId = 'pap' | 'ppi' | 'ramsay';
type RamsayTableId = 'ramsay' | 'ramsayIco';

type Option = {
  label: Record<Lang, string>;
  points: number;
};

type Variable = {
  id: string;
  title: Record<Lang, string>;
  helper: Record<Lang, string>;
  options: Option[];
};

type Interpretation = {
  id: string;
  title: Record<Lang, string>;
  detail: Record<Lang, string>;
  range: Record<Lang, string>;
  tone: 'good' | 'warning' | 'danger';
  matches: (total: number) => boolean;
};

type Calculator = {
  id: CalculatorId;
  name: string;
  shortName: string;
  subtitle: Record<Lang, string>;
  intro: Record<Lang, string>;
  totalLabel: Record<Lang, string>;
  interpretationLabel: Record<Lang, string>;
  variables: Variable[];
  interpretations: Interpretation[];
};

type PpsRow = {
  level: string;
  ambulation: Record<Lang, string>;
  activity: Record<Lang, string>;
  selfCare: Record<Lang, string>;
  intake: Record<Lang, string>;
  consciousness: Record<Lang, string>;
};

type KarnofskyRow = {
  percentage: string;
  category: Record<Lang, string>;
  characteristic: Record<Lang, string>;
};

type RamsayRow = {
  level: string;
  description: Record<Lang, string>;
  group?: Record<Lang, string>;
};

const papVariables: Variable[] = [
  {
    id: 'pap-dyspnea',
    title: { ca: 'Dispnea', es: 'Disnea' },
    helper: { ca: 'Presència o absència de dispnea', es: 'Presencia o ausencia de disnea' },
    options: [
      { label: { ca: 'Absent', es: 'Ausente' }, points: 0 },
      { label: { ca: 'Present', es: 'Presente' }, points: 1 },
    ],
  },
  {
    id: 'pap-anorexia',
    title: { ca: 'Anorèxia', es: 'Anorexia' },
    helper: { ca: "Presència o absència d'anorèxia", es: 'Presencia o ausencia de anorexia' },
    options: [
      { label: { ca: 'Absent', es: 'Ausente' }, points: 0 },
      { label: { ca: 'Present', es: 'Presente' }, points: 1.5 },
    ],
  },
  {
    id: 'pap-clinical-estimate',
    title: { ca: 'Estimació clínica', es: 'Estimación clínica' },
    helper: { ca: 'Supervivència estimada en setmanes', es: 'Supervivencia estimada en semanas' },
    options: [
      { label: { ca: '> 12 setmanes', es: '> 12 semanas' }, points: 0 },
      { label: { ca: '11-12 setmanes', es: '11-12 semanas' }, points: 2 },
      { label: { ca: '9-10 setmanes', es: '9-10 semanas' }, points: 2.5 },
      { label: { ca: '7-8 setmanes', es: '7-8 semanas' }, points: 2.5 },
      { label: { ca: '5-6 setmanes', es: '5-6 semanas' }, points: 4.5 },
      { label: { ca: '3-4 setmanes', es: '3-4 semanas' }, points: 6 },
      { label: { ca: '1-2 setmanes', es: '1-2 semanas' }, points: 8.5 },
    ],
  },
  {
    id: 'pap-karnofsky',
    title: { ca: 'Índex de Karnofsky', es: 'Índice de Karnofsky' },
    helper: { ca: 'Valor de funcionalitat Karnofsky', es: 'Valor de funcionalidad Karnofsky' },
    options: [
      { label: { ca: '>= 30', es: '>= 30' }, points: 0 },
      { label: { ca: '10-20', es: '10-20' }, points: 2.5 },
    ],
  },
  {
    id: 'pap-leukocytes',
    title: { ca: 'Leucòcits totals per mm3', es: 'Leucocitos totales por mm3' },
    helper: { ca: 'Recompte total de leucòcits', es: 'Recuento total de leucocitos' },
    options: [
      { label: { ca: '<= 8.500', es: '<= 8.500' }, points: 0 },
      { label: { ca: '8.501-11.000', es: '8.501-11.000' }, points: 0.5 },
      { label: { ca: '> 11.000', es: '> 11.000' }, points: 1.5 },
    ],
  },
  {
    id: 'pap-lymphocytes',
    title: { ca: 'Percentatge de limfòcits', es: 'Porcentaje de linfocitos' },
    helper: { ca: 'Percentatge de limfòcits en sang', es: 'Porcentaje de linfocitos en sangre' },
    options: [
      { label: { ca: '< 12%', es: '< 12%' }, points: 2.5 },
      { label: { ca: '12-19,9%', es: '12-19,9%' }, points: 1 },
      { label: { ca: '>= 20%', es: '>= 20%' }, points: 0 },
    ],
  },
];

const ppiVariables: Variable[] = [
  {
    id: 'ppi-performance',
    title: { ca: 'Palliative Performance Scale', es: 'Palliative Performance Scale' },
    helper: { ca: 'Estat funcional segons PPS', es: 'Estado funcional según PPS' },
    options: [
      { label: { ca: '> 60', es: '> 60' }, points: 0 },
      { label: { ca: '30-50', es: '30-50' }, points: 2.5 },
      { label: { ca: '10-20', es: '10-20' }, points: 4 },
    ],
  },
  {
    id: 'ppi-oral-intake',
    title: { ca: 'Ingesta oral', es: 'Ingesta oral' },
    helper: { ca: 'Quantitat d\'ingesta oral actual', es: 'Cantidad de ingesta oral actual' },
    options: [
      { label: { ca: 'Normal', es: 'Normal' }, points: 0 },
      { label: { ca: 'Reduïda però més que bocades', es: 'Reducida pero más que bocados' }, points: 1 },
      { label: { ca: 'Bocades o menys', es: 'Bocados o menos' }, points: 2.5 },
    ],
  },
  {
    id: 'ppi-edema',
    title: { ca: 'Edema', es: 'Edema' },
    helper: { ca: 'Presència o absència d\'edema', es: 'Presencia o ausencia de edema' },
    options: [
      { label: { ca: 'Absent', es: 'Ausente' }, points: 0 },
      { label: { ca: 'Present', es: 'Presente' }, points: 1 },
    ],
  },
  {
    id: 'ppi-dyspnea-rest',
    title: { ca: 'Dispnea en repòs', es: 'Disnea en reposo' },
    helper: { ca: 'Dispnea present en situació de repòs', es: 'Disnea presente en situación de reposo' },
    options: [
      { label: { ca: 'Absent', es: 'Ausente' }, points: 0 },
      { label: { ca: 'Present', es: 'Presente' }, points: 3.5 },
    ],
  },
  {
    id: 'ppi-delirium',
    title: { ca: 'Deliri', es: 'Delirio' },
    helper: { ca: 'Presència o absència de deliri', es: 'Presencia o ausencia de delirio' },
    options: [
      { label: { ca: 'Absent', es: 'Ausente' }, points: 0 },
      { label: { ca: 'Present', es: 'Presente' }, points: 4 },
    ],
  },
];

const calculators: Calculator[] = [
  {
    id: 'pap',
    name: 'PaP Score',
    shortName: 'PaP',
    subtitle: { ca: 'Palliative Prognostic Score', es: 'Palliative Prognostic Score' },
    intro: {
      ca: 'Selecciona cada variable per calcular automàticament la puntuació total i el grup pronòstic.',
      es: 'Selecciona cada variable para calcular automáticamente la puntuación total y el grupo pronóstico.',
    },
    totalLabel: { ca: 'Total de punts', es: 'Total de puntos' },
    interpretationLabel: { ca: 'Grup de risc', es: 'Grupo de riesgo' },
    variables: papVariables,
    interpretations: [
      {
        id: 'pap-a',
        title: { ca: 'Grup A', es: 'Grupo A' },
        detail: {
          ca: 'Probabilitat de sobreviure a 30 dies > 70%',
          es: 'Probabilidad de supervivencia a 30 días > 70%',
        },
        range: { ca: '0 - 5,5 punts', es: '0 - 5,5 puntos' },
        tone: 'good',
        matches: (total) => total <= 5.5,
      },
      {
        id: 'pap-b',
        title: { ca: 'Grup B', es: 'Grupo B' },
        detail: {
          ca: 'Probabilitat de sobreviure a 30 dies 30-70%',
          es: 'Probabilidad de supervivencia a 30 días 30-70%',
        },
        range: { ca: '5,6 - 11 punts', es: '5,6 - 11 puntos' },
        tone: 'warning',
        matches: (total) => total > 5.5 && total <= 11,
      },
      {
        id: 'pap-c',
        title: { ca: 'Grup C', es: 'Grupo C' },
        detail: {
          ca: 'Probabilitat de sobreviure a 30 dies < 30%',
          es: 'Probabilidad de supervivencia a 30 días < 30%',
        },
        range: { ca: '11,1 - 17,5 punts', es: '11,1 - 17,5 puntos' },
        tone: 'danger',
        matches: (total) => total > 11,
      },
    ],
  },
  {
    id: 'ppi',
    name: 'PPI',
    shortName: 'PPI',
    subtitle: { ca: 'Palliative Prognostic Index', es: 'Palliative Prognostic Index' },
    intro: {
      ca: 'Calcula el PPI a partir del PPS, la ingesta oral i la presència de símptomes clau.',
      es: 'Calcula el PPI a partir del PPS, la ingesta oral y la presencia de síntomas clave.',
    },
    totalLabel: { ca: 'Total PPI', es: 'Total PPI' },
    interpretationLabel: { ca: 'Interpretació', es: 'Interpretación' },
    variables: ppiVariables,
    interpretations: [
      {
        id: 'ppi-low',
        title: { ca: 'PPI <= 4', es: 'PPI <= 4' },
        detail: { ca: 'Supervivència superior a 6 setmanes', es: 'Supervivencia superior a 6 semanas' },
        range: { ca: '<= 4 punts', es: '<= 4 puntos' },
        tone: 'good',
        matches: (total) => total <= 4,
      },
      {
        id: 'ppi-medium',
        title: { ca: 'PPI > 4', es: 'PPI > 4' },
        detail: { ca: 'Supervivència inferior a 6 setmanes', es: 'Supervivencia inferior a 6 semanas' },
        range: { ca: '> 4 punts', es: '> 4 puntos' },
        tone: 'warning',
        matches: (total) => total > 4 && total <= 6,
      },
      {
        id: 'ppi-high',
        title: { ca: 'PPI > 6', es: 'PPI > 6' },
        detail: { ca: 'Supervivència inferior a 3 setmanes', es: 'Supervivencia inferior a 3 semanas' },
        range: { ca: '> 6 punts', es: '> 6 puntos' },
        tone: 'danger',
        matches: (total) => total > 6,
      },
    ],
  },
  {
    id: 'ramsay',
    name: 'Escala de Ramsay',
    shortName: 'Ramsay',
    subtitle: { ca: 'Escala de sedació', es: 'Escala de sedación' },
    intro: {
      ca: 'Consulta les escales de Ramsay i Ramsay-ICO per valorar el nivell de sedació.',
      es: 'Consulta las escalas de Ramsay y Ramsay-ICO para valorar el nivel de sedación.',
    },
    totalLabel: { ca: '', es: '' },
    interpretationLabel: { ca: '', es: '' },
    variables: [],
    interpretations: [],
  },
];

const copy = {
  ca: {
    suiteTitle: 'Escales de cures pal·liatives',
    center: 'Hospital Santa Creu Jesús-Tortosa',
    language: 'Idioma',
    chooseCalculator: 'Calculadora',
    variables: 'Variables',
    selectedPoints: 'Punts seleccionats',
    result: 'Resultat',
    range: 'Rang',
    reset: 'Netejar',
    table: 'Taula de referència',
    openKarnofsky: 'Consultar taula Karnofsky',
    openPps: 'Consultar taula PPS',
    close: 'Tancar',
    karnofskyTitle: 'Estat funcional o rendiment físic segons Karnofsky',
    karnofskyPercentage: 'Percentatge',
    karnofskyCategory: 'Categoria general',
    karnofskyCharacteristic: 'Característica del pacient i nivell d’activitat',
    ramsayLevel: 'Nivell',
    ramsayDescription: 'Descripció',
    ramsayTitle: 'Escala de sedació de Ramsay',
    ramsayIcoTitle: 'Escala de Ramsay-ICO',
    ppsTitle: 'Palliative Performance Scale versió 2 (PPSv2)',
    ppsLevel: 'Nivell PPS',
    ppsAmbulation: 'Deambular',
    ppsActivity: 'Activitat i evidència de malaltia',
    ppsSelfCare: "Cura d'un mateix",
    ppsIntake: 'Ingesta',
    ppsConsciousness: 'Nivell de consciència',
  },
  es: {
    suiteTitle: 'Escalas de cuidados paliativos',
    center: 'Hospital Santa Creu Jesús-Tortosa',
    language: 'Idioma',
    chooseCalculator: 'Calculadora',
    variables: 'Variables',
    selectedPoints: 'Puntos seleccionados',
    result: 'Resultado',
    range: 'Rango',
    reset: 'Limpiar',
    table: 'Tabla de referencia',
    openKarnofsky: 'Consultar tabla Karnofsky',
    openPps: 'Consultar tabla PPS',
    close: 'Cerrar',
    karnofskyTitle: 'Estado funcional o desempeño físico según Karnofsky',
    karnofskyPercentage: 'Porcentaje',
    karnofskyCategory: 'Categoría general',
    karnofskyCharacteristic: 'Característica del paciente y nivel de actividad',
    ramsayLevel: 'Nivel',
    ramsayDescription: 'Descripción',
    ramsayTitle: 'Escala de sedación de Ramsay',
    ramsayIcoTitle: 'Escala de Ramsay-ICO',
    ppsTitle: 'Palliative Performance Scale versión 2 (PPSv2)',
    ppsLevel: 'Nivel PPS',
    ppsAmbulation: 'Deambular',
    ppsActivity: 'Actividad y evidencia de enfermedad',
    ppsSelfCare: 'Cuidado de sí mismo',
    ppsIntake: 'Ingesta',
    ppsConsciousness: 'Nivel de conciencia',
  },
};

const ramsayRows: RamsayRow[] = [
  {
    level: '1',
    group: { ca: 'Despert', es: 'Despierto' },
    description: { ca: 'Amb ansietat i agitació o inquiet', es: 'Con ansiedad y agitación o inquieto' },
  },
  {
    level: '2',
    group: { ca: 'Despert', es: 'Despierto' },
    description: { ca: 'Cooperador, orientat i tranquil', es: 'Cooperador, orientado y tranquilo' },
  },
  {
    level: '3',
    group: { ca: 'Despert', es: 'Despierto' },
    description: {
      ca: 'Somnolent. Respon a estímuls verbals normals',
      es: 'Somnoliento. Responde a estímulos verbales normales',
    },
  },
  {
    level: '4',
    group: { ca: 'Adormit', es: 'Dormido' },
    description: {
      ca: 'Resposta ràpida a sorolls forts o a la percussió lleu a l’entrecella',
      es: 'Respuesta rápida a ruidos fuertes o a la percusión leve en el entrecejo',
    },
  },
  {
    level: '5',
    group: { ca: 'Adormit', es: 'Dormido' },
    description: {
      ca: 'Resposta peresosa a sorolls forts o a la percussió lleu a l’entrecella',
      es: 'Respuesta perezosa a ruidos fuertes o a la percusión leve en el entrecejo',
    },
  },
  {
    level: '6',
    group: { ca: 'Adormit', es: 'Dormido' },
    description: {
      ca: 'Absència de resposta a sorolls forts o a la percussió lleu a l’entrecella',
      es: 'Ausencia de respuesta a ruidos fuertes o a la percusión leve en el entrecejo',
    },
  },
];

const ramsayIcoRows: RamsayRow[] = [
  {
    level: '1',
    description: { ca: 'Agitat, angoixat', es: 'Agitado, angustiado' },
  },
  {
    level: '2',
    description: { ca: 'Tranquil i col·laborador', es: 'Tranquilo y colaborador' },
  },
  {
    level: '3a',
    description: { ca: 'Resposta agitada a estímuls verbals', es: 'Respuesta agitada a estímulos verbales' },
  },
  {
    level: '3b',
    description: { ca: 'Resposta tranquil·la a estímuls verbals', es: 'Respuesta tranquila a estímulos verbales' },
  },
  {
    level: '4a',
    description: {
      ca: 'Resposta ràpida i agitada a la pressió glabel·lar o a estímuls dolorosos',
      es: 'Respuesta rápida y agitada a la presión glabelar o estímulos dolorosos',
    },
  },
  {
    level: '4b',
    description: {
      ca: 'Resposta ràpida i tranquil·la a la pressió glabel·lar o a estímuls dolorosos',
      es: 'Respuesta rápida y tranquila a la presión glabelar o estímulos dolorosos',
    },
  },
  {
    level: '5',
    description: {
      ca: 'Resposta peresosa a la pressió glabel·lar o a estímuls dolorosos',
      es: 'Respuesta perezosa a la presión glabelar o estímulos dolorosos',
    },
  },
  {
    level: '6',
    description: { ca: 'Absència de resposta', es: 'Ausencia de respuesta' },
  },
];

const karnofskyRows: KarnofskyRow[] = [
  {
    percentage: '100%',
    category: {
      ca: 'Capaç de fer activitats normals, no requereix cures especials',
      es: 'Capaz de realizar actividades normales, no requiere cuidados especiales',
    },
    characteristic: {
      ca: 'Activitat normal. Sense símptomes ni evidència de malaltia',
      es: 'Actividad normal. Sin síntomas ni evidencia de enfermedad',
    },
  },
  {
    percentage: '90%',
    category: {
      ca: 'Capaç de fer activitats normals, no requereix cures especials',
      es: 'Capaz de realizar actividades normales, no requiere cuidados especiales',
    },
    characteristic: {
      ca: 'Activitat normal. Signes i símptomes lleus de malaltia',
      es: 'Actividad normal. Signos y síntomas leves de enfermedad',
    },
  },
  {
    percentage: '80%',
    category: {
      ca: 'Capaç de fer activitats normals, no requereix cures especials',
      es: 'Capaz de realizar actividades normales, no requiere cuidados especiales',
    },
    characteristic: {
      ca: 'Activitat normal amb esforç. Alguns signes o símptomes de malaltia',
      es: 'Actividad normal con esfuerzo. Algunos signos o síntomas de enfermedad',
    },
  },
  {
    percentage: '70%',
    category: {
      ca: 'Incapaç de treballar, pot viure a casa i tenir cura de si mateix amb ajuda variable',
      es: 'Incapaz de trabajar, puede vivir en casa y autocuidarse con ayuda variable',
    },
    characteristic: {
      ca: 'Té cura de si mateix, però és incapaç de dur a terme una activitat o treball normal',
      es: 'Cuida de sí mismo, pero es incapaz de llevar a cabo una actividad o trabajo normal',
    },
  },
  {
    percentage: '60%',
    category: {
      ca: 'Incapaç de treballar, pot viure a casa i tenir cura de si mateix amb ajuda variable',
      es: 'Incapaz de trabajar, puede vivir en casa y autocuidarse con ayuda variable',
    },
    characteristic: {
      ca: 'Necessita ajuda ocasional d’altres persones, però pot tenir cura de la major part de les seves necessitats',
      es: 'Necesita ayuda ocasional de otros, pero es capaz de cuidar de sí mismo para la mayor parte de sus necesidades',
    },
  },
  {
    percentage: '50%',
    category: {
      ca: 'Incapaç de treballar, pot viure a casa i tenir cura de si mateix amb ajuda variable',
      es: 'Incapaz de trabajar, puede vivir en casa y autocuidarse con ayuda variable',
    },
    characteristic: {
      ca: 'Requereix ajuda considerable d’altres persones i cures especials freqüents',
      es: 'Requiere ayuda considerable de otros y cuidados especiales frecuentes',
    },
  },
  {
    percentage: '40%',
    category: {
      ca: 'Incapaç de l’autocura. Requereix cures especials i és susceptible d’hospitalització. Probable avenç ràpid de la malaltia',
      es: 'Incapaz de su autocuidado. Requiere cuidados especiales, susceptible de hospitalización. Probable avance rápido de la enfermedad',
    },
    characteristic: {
      ca: 'Incapacitat. Requereix cures especials',
      es: 'Incapacitado. Requiere cuidados especiales',
    },
  },
  {
    percentage: '30%',
    category: {
      ca: 'Incapaç de l’autocura. Requereix cures especials i és susceptible d’hospitalització. Probable avenç ràpid de la malaltia',
      es: 'Incapaz de su autocuidado. Requiere cuidados especiales, susceptible de hospitalización. Probable avance rápido de la enfermedad',
    },
    characteristic: {
      ca: 'Greument incapacitat. Indicació d’hospitalització encara que no hi hagi indicis de mort imminent',
      es: 'Severamente incapacitado. Indicación de hospitalización aunque no hay indicios de muerte inminente',
    },
  },
  {
    percentage: '20%',
    category: {
      ca: 'Incapaç de l’autocura. Requereix cures especials i és susceptible d’hospitalització. Probable avenç ràpid de la malaltia',
      es: 'Incapaz de su autocuidado. Requiere cuidados especiales, susceptible de hospitalización. Probable avance rápido de la enfermedad',
    },
    characteristic: {
      ca: 'Greument malalt. Necessita assistència activa de suport',
      es: 'Gravemente enfermo. Necesita asistencia activa de soporte',
    },
  },
  {
    percentage: '10%',
    category: {
      ca: 'Incapaç de l’autocura. Requereix cures especials i és susceptible d’hospitalització. Probable avenç ràpid de la malaltia',
      es: 'Incapaz de su autocuidado. Requiere cuidados especiales, susceptible de hospitalización. Probable avance rápido de la enfermedad',
    },
    characteristic: { ca: 'Moribund', es: 'Moribundo' },
  },
  {
    percentage: '0%',
    category: {
      ca: 'Incapaç de l’autocura. Requereix cures especials i és susceptible d’hospitalització. Probable avenç ràpid de la malaltia',
      es: 'Incapaz de su autocuidado. Requiere cuidados especiales, susceptible de hospitalización. Probable avance rápido de la enfermedad',
    },
    characteristic: { ca: 'Mort', es: 'Fallecido' },
  },
];

const ppsRows: PpsRow[] = [
  {
    level: '100%',
    ambulation: { ca: 'Completa', es: 'Completo' },
    activity: {
      ca: 'Treball i activitat normals. Sense evidència de malaltia',
      es: 'Trabajo y actividad normal. Sin evidencia de enfermedad',
    },
    selfCare: { ca: 'Completa', es: 'Completo' },
    intake: { ca: 'Normal', es: 'Normal' },
    consciousness: { ca: 'Alerta', es: 'Alerta' },
  },
  {
    level: '90%',
    ambulation: { ca: 'Completa', es: 'Completo' },
    activity: {
      ca: 'Treball i activitat normals. Evidència mínima de malaltia',
      es: 'Trabajo y actividad normal. Mínima evidencia de enfermedad',
    },
    selfCare: { ca: 'Completa', es: 'Completo' },
    intake: { ca: 'Normal', es: 'Normal' },
    consciousness: { ca: 'Alerta', es: 'Alerta' },
  },
  {
    level: '80%',
    ambulation: { ca: 'Completa', es: 'Completo' },
    activity: {
      ca: 'Activitat normal o treball amb esforç. Evidència mínima de malaltia',
      es: 'Actividad normal/trabajo con esfuerzo. Mínima evidencia de enfermedad',
    },
    selfCare: { ca: 'Completa', es: 'Completo' },
    intake: { ca: 'Normal o reduïda', es: 'Normal o reducida' },
    consciousness: { ca: 'Alerta', es: 'Alerta' },
  },
  {
    level: '70%',
    ambulation: { ca: 'Reduïda', es: 'Reducido' },
    activity: {
      ca: 'Incapaç de treballar i fer activitat normal. Malaltia significativa',
      es: 'Incapaz de trabajar y realizar actividad normal. Enfermedad significativa',
    },
    selfCare: { ca: 'Completa', es: 'Completo' },
    intake: { ca: 'Normal o reduïda', es: 'Normal o reducida' },
    consciousness: { ca: 'Alerta', es: 'Alerta' },
  },
  {
    level: '60%',
    ambulation: { ca: 'Reduïda', es: 'Reducido' },
    activity: {
      ca: 'Incapaç de fer aficions o tasques de la llar. Malaltia significativa',
      es: 'Incapaz de realizar aficiones/tareas del hogar. Enfermedad significativa',
    },
    selfCare: { ca: 'Assistència ocasional', es: 'Asistencia ocasional' },
    intake: { ca: 'Normal o reduïda', es: 'Normal o reducida' },
    consciousness: { ca: 'Alerta o confús', es: 'Alerta o confuso' },
  },
  {
    level: '50%',
    ambulation: { ca: 'Principalment assegut/estirat', es: 'Principalmente sentado/tumbado' },
    activity: {
      ca: 'Incapaç de fer qualsevol treball. Malaltia severa',
      es: 'Incapaz de realizar cualquier trabajo. Enfermedad severa',
    },
    selfCare: { ca: 'Assistència considerable', es: 'Asistencia considerable' },
    intake: { ca: 'Normal o reduïda', es: 'Normal o reducida' },
    consciousness: { ca: 'Alerta o somnolent +/- confús', es: 'Alerta o somnoliento +/- confuso' },
  },
  {
    level: '40%',
    ambulation: { ca: 'Principalment enllitat', es: 'Principalmente encamado' },
    activity: {
      ca: "Incapaç de fer la majoria d'activitats. Malaltia severa",
      es: 'Incapaz de realizar la mayoría de actividades. Enfermedad severa',
    },
    selfCare: { ca: 'Principalment assistit', es: 'Principalmente asistido' },
    intake: { ca: 'Normal o reduïda', es: 'Normal o reducida' },
    consciousness: { ca: 'Alerta o somnolent +/- confús', es: 'Alerta o somnoliento +/- confuso' },
  },
  {
    level: '30%',
    ambulation: { ca: 'Completament enllitat', es: 'Completamente encamado' },
    activity: {
      ca: 'Incapaç de fer qualsevol activitat. Malaltia severa',
      es: 'Incapaz de realizar cualquier actividad. Enfermedad severa',
    },
    selfCare: { ca: 'Totalment dependent', es: 'Totalmente dependiente' },
    intake: { ca: 'Reduïda', es: 'Reducida' },
    consciousness: { ca: 'Alerta o somnolent +/- confús', es: 'Alerta o somnoliento +/- confuso' },
  },
  {
    level: '20%',
    ambulation: { ca: 'Completament enllitat', es: 'Completamente encamado' },
    activity: {
      ca: 'Incapaç de fer cap activitat. Malaltia severa',
      es: 'Incapaz de realizar ninguna actividad. Enfermedad severa',
    },
    selfCare: { ca: 'Totalment dependent', es: 'Totalmente dependiente' },
    intake: { ca: 'Petits glops', es: 'Pequeños sorbos' },
    consciousness: { ca: 'Alerta o somnolent +/- confús', es: 'Alerta o somnoliento +/- confuso' },
  },
  {
    level: '10%',
    ambulation: { ca: 'Completament enllitat', es: 'Completamente encamado' },
    activity: {
      ca: 'Incapaç de fer cap activitat. Malaltia severa',
      es: 'Incapaz de realizar ninguna actividad. Enfermedad severa',
    },
    selfCare: { ca: 'Totalment dependent', es: 'Totalmente dependiente' },
    intake: { ca: 'Només cures de la boca', es: 'Solo cuidados de la boca' },
    consciousness: { ca: 'Somnolent o comatós', es: 'Somnoliento o comatoso' },
  },
  {
    level: '0%',
    ambulation: { ca: 'Mort', es: 'Muerto' },
    activity: { ca: '---', es: '---' },
    selfCare: { ca: '---', es: '---' },
    intake: { ca: '---', es: '---' },
    consciousness: { ca: '---', es: '---' },
  },
];

function formatPoints(value: number) {
  return value.toLocaleString('ca-ES', { maximumFractionDigits: 1 });
}

function getDefaultSelected() {
  return Object.fromEntries(
    calculators.flatMap((calculator) =>
      calculator.variables.map((variable) => [variable.id, 0]),
    ),
  );
}

function getInterpretation(calculator: Calculator, total: number) {
  return calculator.interpretations.find((interpretation) => interpretation.matches(total)) ?? calculator.interpretations[0];
}

function App() {
  const [lang, setLang] = useState<Lang>('ca');
  const [activeCalculatorId, setActiveCalculatorId] = useState<CalculatorId>('pap');
  const [selectedOption, setSelectedOption] = useState<Record<string, number>>(getDefaultSelected);
  const [isKarnofskyTableOpen, setIsKarnofskyTableOpen] = useState(false);
  const [isPpsTableOpen, setIsPpsTableOpen] = useState(false);
  const [selectedKarnofskyPercentage, setSelectedKarnofskyPercentage] = useState<string | null>(null);
  const [selectedPpsLevel, setSelectedPpsLevel] = useState<string | null>(null);
  const [activeRamsayTable, setActiveRamsayTable] = useState<RamsayTableId | null>(null);
  const [selectedRamsayRows, setSelectedRamsayRows] = useState<Record<RamsayTableId, string | null>>({
    ramsay: null,
    ramsayIco: null,
  });

  const t = copy[lang];
  const activeCalculator = calculators.find((calculator) => calculator.id === activeCalculatorId) ?? calculators[0];
  const total = activeCalculator.variables.reduce(
    (sum, variable) => sum + variable.options[selectedOption[variable.id]].points,
    0,
  );
  const interpretation = getInterpretation(activeCalculator, total);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') {
        return;
      }

      setIsKarnofskyTableOpen(false);
      setIsPpsTableOpen(false);
      setActiveRamsayTable(null);
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  function handleChange(variableId: string, optionIndex: string) {
    setSelectedOption((current) => ({ ...current, [variableId]: Number(optionIndex) }));
  }

  function handleReset() {
    setSelectedOption((current) => ({
      ...current,
      ...Object.fromEntries(
        activeCalculator.variables.map((variable) => [variable.id, 0]),
      ),
    }));
  }

  function renderRamsayTable(rows: RamsayRow[], title: string, tableId: RamsayTableId, expanded = false) {
    return (
      <article
        className={`panel ramsay-card ${expanded ? 'expanded' : ''}`}
        onClick={() => !expanded && setActiveRamsayTable(tableId)}
      >
        <h3>{title}</h3>
        <div className="ramsay-table-wrap">
          <table className="pps-table ramsay-table">
            <thead>
              <tr>
                <th>{t.ramsayLevel}</th>
                <th>{t.ramsayDescription}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  className={selectedRamsayRows[tableId] === row.level ? 'selected' : ''}
                  key={row.level}
                  onClick={(event) => {
                    if (!expanded) {
                      return;
                    }

                    event.stopPropagation();
                    setSelectedRamsayRows((current) => ({
                      ...current,
                      [tableId]: current[tableId] === row.level ? null : row.level,
                    }));
                  }}
                >
                  <th scope="row">
                    {row.group && <small>{row.group[lang]}</small>}
                    <span>{row.level}</span>
                  </th>
                  <td>{row.description[lang]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    );
  }

  return (
    <main className="app-shell">
      <header className="site-header">
        <div className="brand-block">
          <img src={logoHospital} alt="Hospital Santa Creu Jesús-Tortosa" />
          <div>
            <h1>{t.suiteTitle}</h1>
          </div>
        </div>

        <label className="language-switch">
          <span>{t.language}</span>
          <select value={lang} onChange={(event) => setLang(event.target.value as Lang)}>
            <option value="ca">Català</option>
            <option value="es">Castellano</option>
          </select>
        </label>
      </header>

      <section className="calculator-hero">
        <div>
          <p className="eyebrow">{activeCalculator.id === 'ramsay' ? activeCalculator.subtitle[lang] : t.chooseCalculator}</p>
          <h2>{activeCalculator.name}</h2>
          <p className="subtitle">{activeCalculator.subtitle[lang]}</p>
          <p className="intro">{activeCalculator.intro[lang]}</p>
        </div>

        <nav className="calculator-tabs" aria-label={t.chooseCalculator}>
          {calculators.map((calculator) => (
            <button
              className={calculator.id === activeCalculator.id ? 'active' : ''}
              key={calculator.id}
              type="button"
              onClick={() => setActiveCalculatorId(calculator.id)}
            >
              <span>{calculator.shortName}</span>
              <small>{calculator.subtitle[lang]}</small>
            </button>
          ))}
        </nav>
      </section>

      {activeCalculator.id === 'ramsay' && (
        <section className="ramsay-grid">
          {renderRamsayTable(ramsayRows, t.ramsayTitle, 'ramsay')}
          {renderRamsayTable(ramsayIcoRows, t.ramsayIcoTitle, 'ramsayIco')}
        </section>
      )}

      {activeCalculator.id !== 'ramsay' && (
        <section className="content-grid">
        <div className="panel variable-panel">
          <div className="section-heading">
            <span>{t.variables}</span>
            <span>{t.selectedPoints}</span>
          </div>

          <div className="variable-list">
            {activeCalculator.variables.map((variable) => (
              <article className="variable-card" key={variable.id}>
                <div className="variable-copy">
                  <h3>{variable.title[lang]}</h3>
                  <p>{variable.helper[lang]}</p>
                </div>

                <div className="control-row">
                  <select
                    aria-label={variable.title[lang]}
                    value={selectedOption[variable.id]}
                    onChange={(event) => handleChange(variable.id, event.target.value)}
                  >
                    {variable.options.map((option, index) => (
                      <option key={`${variable.id}-${index}`} value={index}>
                        {option.label[lang]} - {formatPoints(option.points)}
                      </option>
                    ))}
                  </select>
                  <strong>{formatPoints(variable.options[selectedOption[variable.id]].points)}</strong>
                </div>
              </article>
            ))}
          </div>
        </div>

        <aside className="result-stack">
          {activeCalculator.id === 'pap' && (
            <button className="secondary-button lookup-standalone-button" type="button" onClick={() => setIsKarnofskyTableOpen(true)}>
              {t.openKarnofsky}
            </button>
          )}

          {activeCalculator.id === 'ppi' && (
            <button className="secondary-button lookup-standalone-button" type="button" onClick={() => setIsPpsTableOpen(true)}>
              {t.openPps}
            </button>
          )}

          <section className="result-card">
            <p className="eyebrow">{t.result}</p>
            <div className="score-display">
              <span>{formatPoints(total)}</span>
              <small>{activeCalculator.totalLabel[lang]}</small>
            </div>

            <div className={`risk-pill tone-${interpretation.tone}`}>
              <span>{interpretation.title[lang]}</span>
              <strong>{interpretation.detail[lang]}</strong>
            </div>

            <dl className="risk-meta">
              <div>
                <dt>{activeCalculator.interpretationLabel[lang]}</dt>
                <dd>{interpretation.title[lang]}</dd>
              </div>
              <div>
                <dt>{t.range}</dt>
                <dd>{interpretation.range[lang]}</dd>
              </div>
            </dl>

            <button className="reset-button" type="button" onClick={handleReset}>
              {t.reset}
            </button>
          </section>

        </aside>

        <section className="panel reference-card reference-wide">
          <h3>{t.table}</h3>
          {activeCalculator.interpretations.map((item) => (
            <div className="reference-row" key={item.id}>
              <strong>{item.title[lang]}</strong>
              <span>{item.detail[lang]}</span>
              <em>{item.range[lang]}</em>
            </div>
          ))}
        </section>
      </section>
      )}

      {isKarnofskyTableOpen && activeCalculator.id === 'pap' && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setIsKarnofskyTableOpen(false)}>
          <section
            aria-modal="true"
            className="pps-modal"
            role="dialog"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="pps-modal-header">
              <div>
                <p className="eyebrow">Karnofsky</p>
                <h3>{t.karnofskyTitle}</h3>
              </div>
              <button className="close-button" type="button" onClick={() => setIsKarnofskyTableOpen(false)}>
                {t.close}
              </button>
            </div>

            <div className="pps-table-wrap">
              <table className="pps-table karnofsky-table">
                <thead>
                  <tr>
                    <th>{t.karnofskyPercentage}</th>
                    <th>{t.karnofskyCategory}</th>
                    <th>{t.karnofskyCharacteristic}</th>
                  </tr>
                </thead>
                <tbody>
                  {karnofskyRows.map((row) => (
                    <tr
                      className={selectedKarnofskyPercentage === row.percentage ? 'selected' : ''}
                      key={row.percentage}
                      onClick={() =>
                        setSelectedKarnofskyPercentage((currentPercentage) =>
                          currentPercentage === row.percentage ? null : row.percentage,
                        )
                      }
                    >
                      <th scope="row">{row.percentage}</th>
                      <td>{row.category[lang]}</td>
                      <td>{row.characteristic[lang]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {activeRamsayTable && activeCalculator.id === 'ramsay' && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setActiveRamsayTable(null)}>
          <section
            aria-modal="true"
            className="pps-modal ramsay-modal"
            role="dialog"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="pps-modal-header">
              <div>
                <p className="eyebrow">Ramsay</p>
                <h3>{activeRamsayTable === 'ramsay' ? t.ramsayTitle : t.ramsayIcoTitle}</h3>
              </div>
              <button className="close-button" type="button" onClick={() => setActiveRamsayTable(null)}>
                {t.close}
              </button>
            </div>

            <div className="ramsay-expanded-wrap">
              {activeRamsayTable === 'ramsay'
                ? renderRamsayTable(ramsayRows, t.ramsayTitle, 'ramsay', true)
                : renderRamsayTable(ramsayIcoRows, t.ramsayIcoTitle, 'ramsayIco', true)}
            </div>
          </section>
        </div>
      )}

      {isPpsTableOpen && activeCalculator.id === 'ppi' && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setIsPpsTableOpen(false)}>
          <section
            aria-modal="true"
            className="pps-modal"
            role="dialog"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="pps-modal-header">
              <div>
                <p className="eyebrow">PPS</p>
                <h3>{t.ppsTitle}</h3>
              </div>
              <button className="close-button" type="button" onClick={() => setIsPpsTableOpen(false)}>
                {t.close}
              </button>
            </div>

            <div className="pps-table-wrap">
              <table className="pps-table">
                <thead>
                  <tr>
                    <th>{t.ppsLevel}</th>
                    <th>{t.ppsAmbulation}</th>
                    <th>{t.ppsActivity}</th>
                    <th>{t.ppsSelfCare}</th>
                    <th>{t.ppsIntake}</th>
                    <th>{t.ppsConsciousness}</th>
                  </tr>
                </thead>
                <tbody>
                  {ppsRows.map((row) => (
                    <tr
                      className={selectedPpsLevel === row.level ? 'selected' : ''}
                      key={row.level}
                      onClick={() =>
                        setSelectedPpsLevel((currentLevel) =>
                          currentLevel === row.level ? null : row.level,
                        )
                      }
                    >
                      <th scope="row">{row.level}</th>
                      <td>{row.ambulation[lang]}</td>
                      <td>{row.activity[lang]}</td>
                      <td>{row.selfCare[lang]}</td>
                      <td>{row.intake[lang]}</td>
                      <td>{row.consciousness[lang]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

export default App;
