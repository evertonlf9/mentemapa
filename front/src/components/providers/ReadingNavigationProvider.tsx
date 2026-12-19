import { createContext, type ReactNode, useState } from "react";

type ReadingNavigation = {
  enabled: boolean;
  toggle: () => void;
};

export const ReadingNavigationContext = createContext<ReadingNavigation>({
  enabled: false,
  toggle: () => undefined,
});

export function ReadingNavigationProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [enabled, setEnabled] = useState(false);
  return (
    <ReadingNavigationContext.Provider
      value={{ enabled, toggle: () => setEnabled((current) => !current) }}
    >
      {children}
    </ReadingNavigationContext.Provider>
  );
}