import React, { useReducer, useCallback, useEffect } from 'react';
import { View, SessionState } from './types';
import type { FocusList, BlockList, FocusSession, GardenPlant, CycleStat, UserSettings } from './types';
import { initialState, reducer } from './state';
import { PopupView } from './views/PopupView';
import { ActiveFocusView } from './views/ActiveFocusView';
import { BreakView } from './views/BreakView';
import { OptionsView } from './views/OptionsView';
import { DashboardView } from './views/DashboardView';
import { TimerIcon, SettingsIcon, DashboardIcon } from './components/icons/NavigationIcons';
import { storage } from './utils/storage';

const safelySendMessage = (message: any) => {
  if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
    try {
      chrome.runtime.sendMessage(message);
    } catch (e) {
      console.warn("Failed to send message:", e);
    }
  }
};

const App = () => {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { isLoaded, loadError, currentView, activeSession, focusLists, blockLists, garden, stats, settings } = state;

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await storage.getData();
        dispatch({ type: 'LOAD_SUCCESS', payload: data });
      } catch (error) {
        console.error("Critical error loading app:", error);
        dispatch({ type: 'LOAD_FAILURE', payload: "Erro ao carregar dados." });
      }
    };
    loadData();
  }, []);

  const updateGarden = (updater: (current: GardenPlant[]) => GardenPlant[]) => {
    const newGarden = updater(garden);
    storage.saveData('garden', newGarden);
    dispatch({ type: 'UPDATE_GARDEN', payload: newGarden });
  };
  const updateStats = (updater: (current: CycleStat[]) => CycleStat[]) => {
    const newStats = updater(stats);
    storage.saveData('stats', newStats);
    dispatch({ type: 'UPDATE_STATS', payload: newStats });
  };
  const updateFocusLists = (lists: FocusList[]) => {
    storage.saveData('focusLists', lists);
    dispatch({ type: 'UPDATE_FOCUS_LISTS', payload: lists });
  };
  const updateBlockLists = (lists: BlockList[]) => {
    storage.saveData('blockLists', lists);
    dispatch({ type: 'UPDATE_BLOCK_LISTS', payload: lists });
  };
  const updateSettings = (newSettings: UserSettings) => {
    storage.saveData('settings', newSettings);
    dispatch({ type: 'UPDATE_SETTINGS', payload: newSettings });
  };

  const startFocus = useCallback((list: FocusList, withPrep: boolean) => {
    const now = Date.now();
    const sessionType = withPrep ? SessionState.PREP : SessionState.FOCUS;
    const minutes = withPrep ? 1 : list.focusMinutes;
    const newSession: FocusSession = { list, state: sessionType, startTime: now, endTime: now + minutes * 60 * 1000 };

    storage.setSession(newSession);
    dispatch({ type: 'SET_ACTIVE_SESSION', payload: newSession });
    dispatch({ type: 'SET_VIEW', payload: View.ACTIVE_FOCUS });
  }, []);

  const handleSessionComplete = useCallback(() => {
    if (!activeSession) return;

    if (activeSession.state === SessionState.PREP) {
      const now = Date.now();
      const newSession: FocusSession = { ...activeSession, state: SessionState.FOCUS, startTime: now, endTime: now + activeSession.list.focusMinutes * 60 * 1000 };
      storage.setSession(newSession);
      dispatch({ type: 'SET_ACTIVE_SESSION', payload: newSession });
    } else {
      safelySendMessage({ action: 'STOP_MUSIC' });
      const now = Date.now();
      const newSession: FocusSession = { ...activeSession, state: SessionState.BREAK, startTime: now, endTime: now + activeSession.list.breakMinutes * 60 * 1000 };
      storage.setSession(newSession);
      dispatch({ type: 'SET_ACTIVE_SESSION', payload: newSession });

      const newPlant: GardenPlant = { id: Date.now(), type: 'sapling', date: new Date().toISOString().split('T')[0], status: 'alive' };
      updateGarden(g => [...g, newPlant]);

      const today = new Date().toISOString().split('T')[0];
      updateStats(s => {
        const newStats = [...s];
        const idx = newStats.findIndex(stat => stat.date === today);
        if (idx > -1) newStats[idx].completed++;
        else newStats.push({ date: today, completed: 1, interrupted: 0, emergencyAccess: {} });
        return newStats;
      });
      dispatch({ type: 'SET_VIEW', payload: View.BREAK });
    }
  }, [activeSession]);

  const handleBreakComplete = useCallback(() => {
    storage.setSession(null);
    dispatch({ type: 'SET_ACTIVE_SESSION', payload: null });
    safelySendMessage({ action: 'CLOSE_OFFSCREEN' });
    dispatch({ type: 'SET_VIEW', payload: View.POPUP });
  }, []);

  const handleExtendFocus = useCallback(() => {
    if (!activeSession) return;
    const now = Date.now();
    const newSession: FocusSession = { ...activeSession, state: SessionState.FOCUS, startTime: now, endTime: now + 15 * 60 * 1000 };
    storage.setSession(newSession);
    dispatch({ type: 'SET_ACTIVE_SESSION', payload: newSession });
  }, [activeSession]);

  const handleGiveUp = useCallback(() => {
    if (!activeSession) return;
    safelySendMessage({ action: 'STOP_MUSIC' });
    safelySendMessage({ action: 'CLOSE_OFFSCREEN' });

    if (activeSession.state !== SessionState.PREP) {
      const newPlant: GardenPlant = { id: Date.now(), type: 'sapling', date: new Date().toISOString().split('T')[0], status: 'withered' };
      updateGarden(g => [...g, newPlant]);
      const today = new Date().toISOString().split('T')[0];
      updateStats(s => {
        const newStats = [...s];
        const idx = newStats.findIndex(stat => stat.date === today);
        if (idx > -1) newStats[idx].interrupted++;
        else newStats.push({ date: today, completed: 0, interrupted: 1, emergencyAccess: {} });
        return newStats;
      });
    }
    storage.setSession(null);
    dispatch({ type: 'SET_ACTIVE_SESSION', payload: null });
    dispatch({ type: 'SET_VIEW', payload: View.POPUP });
  }, [activeSession]);

  if (!isLoaded || loadError) {
    return <div className="page-container justify-center items-center text-center">
        {loadError ? <p className="text-danger">{loadError}</p> : <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>}
    </div>;
  }

  const renderView = () => {
    switch (currentView) {
      case View.ACTIVE_FOCUS:
        return activeSession && <ActiveFocusView session={activeSession} settings={settings} onComplete={handleSessionComplete} onExtend={handleExtendFocus} onGiveUp={handleGiveUp} />;
      case View.BREAK:
        return activeSession && <BreakView session={activeSession} onComplete={handleBreakComplete} />;
      case View.OPTIONS:
        return <OptionsView focusLists={focusLists} blockLists={blockLists} settings={settings} onSaveFocusLists={updateFocusLists} onSaveBlockLists={updateBlockLists} onSaveSettings={updateSettings} />;
      case View.DASHBOARD:
        return <DashboardView garden={garden} stats={stats} settings={settings} />;
      default:
        return <PopupView focusLists={focusLists} onStartFocus={startFocus} />;
    }
  };

  const NavItem = ({view, icon}: {view: View; icon: any;}) => (
    <button onClick={() => dispatch({ type: 'SET_VIEW', payload: view })} className={`nav-item ${currentView === view ? 'active' : ''}`}>
        {icon}
    </button>
  );

  const showNav = currentView !== View.ACTIVE_FOCUS && currentView !== View.BREAK;

  return (
    <>
      {renderView()}
      {showNav && (
        <nav className="nav-dock">
            <NavItem view={View.POPUP} icon={<TimerIcon className="w-6 h-6"/>}/>
            <NavItem view={View.DASHBOARD} icon={<DashboardIcon className="w-6 h-6"/>}/>
            <NavItem view={View.OPTIONS} icon={<SettingsIcon className="w-6 h-6"/>}/>
        </nav>
      )}
    </>
  );
};

export default App;