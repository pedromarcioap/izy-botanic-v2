import { View, SessionState } from './types';
import type { FocusList, BlockList, FocusSession, GardenPlant, CycleStat, UserSettings } from './types';
import { DEFAULT_SETTINGS } from './constants';

export const initialState = {
  isLoaded: false,
  loadError: null,
  currentView: View.POPUP,
  activeSession: null,
  focusLists: [],
  blockLists: [],
  garden: [],
  stats: [],
  settings: DEFAULT_SETTINGS,
};

export function reducer(state, action) {
  switch (action.type) {
    case 'LOAD_SUCCESS':
      return {
        ...state,
        isLoaded: true,
        focusLists: action.payload.focusLists,
        blockLists: action.payload.blockLists,
        garden: action.payload.garden,
        stats: action.payload.stats,
        settings: action.payload.settings,
        activeSession: action.payload.activeSession,
        currentView: action.payload.activeSession
          ? (action.payload.activeSession.state === SessionState.BREAK ? View.BREAK : View.ACTIVE_FOCUS)
          : View.POPUP,
      };
    case 'LOAD_FAILURE':
      return { ...state, isLoaded: true, loadError: action.payload };
    case 'SET_VIEW':
      return { ...state, currentView: action.payload };
    case 'SET_ACTIVE_SESSION':
      return { ...state, activeSession: action.payload };
    case 'UPDATE_FOCUS_LISTS':
      return { ...state, focusLists: action.payload };
    case 'UPDATE_BLOCK_LISTS':
      return { ...state, blockLists: action.payload };
    case 'UPDATE_GARDEN':
      return { ...state, garden: action.payload };
    case 'UPDATE_STATS':
      return { ...state, stats: action.payload };
    case 'UPDATE_SETTINGS':
      return { ...state, settings: action.payload };
    default:
      return state;
  }
}
