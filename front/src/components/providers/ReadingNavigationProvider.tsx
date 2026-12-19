import { type ReactNode, useState } from "react";
import { ReadingNavigationContext } from "./ReadingNavigationContext";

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
