import AsyncStorage from '@react-native-async-storage/async-storage';
import { createRepositoryStore } from 'zustand-repository';
import { createJSONStorage } from 'zustand/middleware';

import { BeloteGame } from '@/domain/belote';

/** Parties de Belote, persistées sur l'appareil. */
export const useBeloteStore = createRepositoryStore<BeloteGame>(
  'BeloteStore',
  (game) => game.id,
  {
    storage: createJSONStorage(() => AsyncStorage),
    partialize: (state) => ({ itemsMap: state.itemsMap }),
    onRehydrateStorage: () => (state, error) => {
      state?.onRehydrateStorage(state, error);
    },
  },
);
