import { createContext } from "react";

export type ReadingNavigation = {
  enabled: boolean;
  toggle: () => void;
};

export const ReadingNavigationContext = createContext<ReadingNavigation>({
  enabled: false,
  toggle: () => undefined,
});
