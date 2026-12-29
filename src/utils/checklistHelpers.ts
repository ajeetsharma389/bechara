export type ChecklistFilter = 'all' | 'remaining' | 'checked';

export interface CheckableItem {
  id: string;
  category: string;
  text: string;
}

export function computeProgress(total: number, checkedCount: number): {
  checked: number;
  remaining: number;
  percent: number;
} {
  const safeTotal = Math.max(0, total);
  const safeChecked = Math.min(safeTotal, Math.max(0, checkedCount));
  const percent = safeTotal === 0 ? 0 : Math.round((safeChecked / safeTotal) * 100);
  return {
    checked: safeChecked,
    remaining: safeTotal - safeChecked,
    percent,
  };
}

export function filterChecklistItems<T extends CheckableItem>(
  items: T[],
  checkedIds: Record<string, boolean>,
  filter: ChecklistFilter,
  category?: string
): T[] {
  return items.filter((item) => {
    if (category && category !== 'All' && item.category !== category) {
      return false;
    }
    const isChecked = Boolean(checkedIds[item.id]);
    if (filter === 'remaining') return !isChecked;
    if (filter === 'checked') return isChecked;
    return true;
  });
}

export interface ReadinessInput {
  twoSemenAnalysesDone: boolean;
  sawAndrologist: boolean;
  femaleAgeOver35: boolean;
  tryingMonths: number;
  treatableCausesChecked: boolean;
  severeFactorOrTubal: boolean;
}

export interface ReadinessGuidance {
  stage: 'evaluate-first' | 'discuss-options' | 'ready-for-specialist';
  headline: string;
  summary: string;
}

export function assessIvfReadiness(input: ReadinessInput): ReadinessGuidance {
  if (input.severeFactorOrTubal) {
    return {
      stage: 'ready-for-specialist',
      headline: 'A direct fertility specialist consult makes sense now',
      summary:
        'When a severe male factor (such as azoospermia or very low motile count), blocked tubes, or genetic condition is already confirmed, meeting both an andrologist and a registered IVF specialist helps you plan safely without losing time.',
    };
  }

  const timeThreshold = input.femaleAgeOver35 ? 6 : 12;
  if (!input.twoSemenAnalysesDone || !input.sawAndrologist) {
    return {
      stage: 'evaluate-first',
      headline: 'Start with a complete male evaluation first',
      summary:
        'Before spending on IVF, get two semen analyses a few weeks apart and a consultation with an andrologist or urologist. This costs a few thousand rupees and can uncover treatable issues.',
    };
  }

  if (input.tryingMonths >= timeThreshold && input.treatableCausesChecked) {
    return {
      stage: 'ready-for-specialist',
      headline: 'You are well prepared to speak with an IVF centre',
      summary:
        'Because the male workup is complete, reversible causes have been reviewed, and you have passed the recommended trying window, you can meet registered centres with clear questions and the 32-point checklist.',
    };
  }

  return {
    stage: 'discuss-options',
    headline: 'Review treatable causes and timeline with your doctor',
    summary:
      'You have strong baseline clarity already. Ask your andrologist whether lifestyle adjustments, medical therapy, varicocele repair, or IUI should be given a defined window before moving to IVF.',
  };
}
