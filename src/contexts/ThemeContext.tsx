import React, { createContext, useContext, useState, useEffect } from 'react';
import { THEME_COLORS, ThemeType } from '../constants';
import { DataPersistence } from '../utils/storageUtils';

interface ThemeContextType {
  currentTheme: ThemeType;
  colors: typeof THEME_COLORS.light;
  setTheme: (theme: ThemeType) => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentTheme, setCurrentTheme] = useState<ThemeType>('light');

  useEffect(() => {
    loadThemePreference();
  }, []);

  const loadThemePreference = async () => {
    try {
      const dataPersistence = DataPersistence.getInstance();
      const settings = await dataPersistence.getAppSettings();
      if (settings?.theme) {
        setCurrentTheme(settings.theme);
      } else if (settings?.darkMode) {
        setCurrentTheme('dark');
      }
    } catch (error) {
      console.error('Load theme preference error:', error);
    }
  };

  const setTheme = async (theme: ThemeType) => {
    try {
      setCurrentTheme(theme);
      
      // 保存主题设置
      const dataPersistence = DataPersistence.getInstance();
      const currentSettings = await dataPersistence.getAppSettings() || {};
      await dataPersistence.storeAppSettings({
        ...currentSettings,
        theme,
        darkMode: theme === 'dark',
      });
    } catch (error) {
      console.error('Save theme preference error:', error);
    }
  };

  const toggleTheme = () => {
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
  };

  const colors = THEME_COLORS[currentTheme];
  const isDarkMode = currentTheme === 'dark';

  return (
    <ThemeContext.Provider value={{
      currentTheme,
      colors,
      setTheme,
      isDarkMode,
      toggleTheme,
    }}>
      {children}
    </ThemeContext.Provider>
  );
};
