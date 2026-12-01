import { createContext, useContext } from 'react';

export interface CardContextValue {
  /** Called by `Card.Title` to publish (or clear) its id so the root can label itself. */
  setTitleId: (id: string | null) => void;
}

export const CardContext = createContext<CardContextValue | null>(null);

export function useCardContext(): CardContextValue | null {
  return useContext(CardContext);
}
