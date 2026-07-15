export const COLORS = {
  bg: {
    primary:   '#0D1117',
    secondary: '#161B22',
    card:      '#1C2128',
    hover:     '#21262D',
    input:     '#0D1117',
  },
  accent: {
    green:  '#00FF87',
    cyan:   '#00D4FF',
    blue:   '#388BFD',
    purple: '#BC8CFF',
    red:    '#FF4757',
    yellow: '#FFD43B',
    orange: '#FF8C00',
  },
  text: {
    primary:   '#E6EDF3',
    secondary: '#8B949E',
    dim:       '#484F58',
  },
  border: {
    default: '#30363D',
    bright:  '#444C56',
  },
};

export const CHART_COLORS = {
  cpu:       COLORS.accent.green,
  ram:       COLORS.accent.cyan,
  netRx:     COLORS.accent.yellow,
  netTx:     COLORS.accent.purple,
  diskRead:  COLORS.accent.blue,
  diskWrite: COLORS.accent.red,
};

export const METRIC_CONFIG = {
  cpu:  { label: 'CPU',   color: COLORS.accent.green,  unit: '%',    icon: '⚡' },
  ram:  { label: 'RAM',   color: COLORS.accent.cyan,   unit: '%',    icon: '🧠' },
  disk: { label: 'Disco', color: COLORS.accent.purple, unit: '%',    icon: '💾' },
  net:  { label: 'Red',   color: COLORS.accent.yellow, unit: 'Mb/s', icon: '🌐' },
};
