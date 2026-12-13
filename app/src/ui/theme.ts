export const C = {
  bg: '#F4F7F2', card: '#FFFFFF', text: '#1D2B1F', sub: '#5B6B5E', line: '#E2E8DF',
  green: '#2E7D32', greenSoft: '#E3F1E1', amber: '#B26A00', amberSoft: '#FFF2DC', red: '#C62828', redSoft: '#FDE7E7', blue: '#1565C0', blueSoft: '#E3EEFB',
};
export const TASK_STYLE: Record<string, { emoji: string; color: string; soft: string }> = {
  water: { emoji: '💧', color: C.blue, soft: C.blueSoft },
  check: { emoji: '🩺', color: C.red, soft: C.redSoft },
  pest: { emoji: '🧴', color: C.amber, soft: C.amberSoft },
  fertilize: { emoji: '🪱', color: '#6D4C41', soft: '#EFE6E1' },
  clean: { emoji: '🧽', color: '#00838F', soft: '#E0F4F5' },
  prune: { emoji: '✂️', color: C.green, soft: C.greenSoft },
  repot: { emoji: '🪴', color: '#8E5A2B', soft: '#F4E9DE' },
};
