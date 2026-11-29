// Colours and type for the interface: blued steel panels with brass trim.

export const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

export const COLORS = {
  panel: 'rgba(19,27,43,0.94)',
  panelEdge: '#46597c',
  inset: '#0e1523',
  button: '#26344f',
  buttonHover: '#33466a',
  buttonActive: '#f2b33d',
  ink: '#f7efdc',
  inkDim: '#9fb0cc',
  inkDark: '#1d1406',
  brass: '#f2b33d',
  good: '#7ee08a',
  bad: '#ff6f5e',
  sky: '#7fd0ee',
};

export const font = (size, weight = 700) => `${weight} ${size}px ${FONT}`;
