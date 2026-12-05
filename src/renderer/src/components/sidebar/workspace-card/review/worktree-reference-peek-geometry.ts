// The peek bubble's size and alignment, measured against the card that holds the stack.
const PEEK_CARD_INSET = 8
const PEEK_MAX_WIDTH = 300
// Deeply nested cards get too narrow to read; the peek then extends left past the card.
const PEEK_MIN_WIDTH = 176

export type PeekGeometry = { width: number; alignOffset: number }

// Right-aligns the peek to the card's inner edge so narrow sidebars never clip it.
export function measurePeek(trigger: HTMLElement): PeekGeometry | null {
  const card = trigger.closest('[data-worktree-card-surface]')
  if (!card) {
    return null
  }
  const cardRect = card.getBoundingClientRect()
  const triggerRect = trigger.getBoundingClientRect()
  return {
    width: Math.max(PEEK_MIN_WIDTH, Math.min(cardRect.width - 2 * PEEK_CARD_INSET, PEEK_MAX_WIDTH)),
    // Radix shifts an end-aligned popper left by a positive offset.
    alignOffset: triggerRect.right - (cardRect.right - PEEK_CARD_INSET)
  }
}

export { PEEK_CARD_INSET }
