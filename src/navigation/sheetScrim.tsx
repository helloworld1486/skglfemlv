import {createContext, useContext} from 'react';

const SheetScrimContext = createContext<(open: boolean) => void>(() => {});

export function useSheetScrim() {
  return useContext(SheetScrimContext);
}

export const SheetScrimProvider = SheetScrimContext.Provider;
