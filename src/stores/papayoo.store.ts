import AsyncStorage from '@react-native-async-storage/async-storage';
import { createRepositoryStore } from 'zustand-repository';
import { createJSONStorage } from 'zustand/middleware';

import { PapayooGame } from '@/domain/papayoo';

/** Parties de Papayoo, persistées sur l'appareil. */
export const usePapayooStore = createRepositoryStore<PapayooGame>(
  'PapayooStore',
  (game) => game.id,
  {
    storage: createJSONStorage(() => AsyncStorage),
    partialize: (state) => ({ itemsMap: state.itemsMap }),
    onRehydrateStorage: () => (state, error) => {
      state?.onRehydrateStorage(state, error);
    },
  },
);
