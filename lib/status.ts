/** Maps free-text status labels to a semantic tone used by .status-pill. */
export type StatusTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral'

const RULES: [RegExp, StatusTone][] = [
  [/(fail|suspend|reject|dispute|cancel|report|overdue|ban|declin|expired|flag|block|error|refund)/i, 'danger'],
  [/(pending|progress|review|process|await|shortlist|interview|draft|hold|queue|partial|unverified)/i, 'warning'],
  [/(complete|verified|success|paid|resolved|approved|accepted|enabled|active|hired|delivered|live|released|done)/i, 'success'],
  [/(open|new|scheduled|sent|featured|invited|applied|submitted)/i, 'info'],
]

export function statusTone(label: unknown): StatusTone {
  const text = String(label ?? '')
  for (const [re, tone] of RULES) if (re.test(text)) return tone
  return 'neutral'
}
