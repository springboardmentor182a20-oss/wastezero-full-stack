// src/app/theme.ts
import { ThemePalette } from '@angular/material/core';

export interface AppTheme {
  primary: ThemePalette;
  accent: ThemePalette;
  warn: ThemePalette;
  background: string;
  text: string;
  cardBackground: string;
}

export const LightTheme: AppTheme = {
  primary: 'indigo',
  accent: 'pink',
  warn: 'red',
  background: '#f5f5f5',
  text: '#212121',
  cardBackground: '#ffffff',
};

export const DarkTheme: AppTheme = {
  primary: 'deep-purple',
  accent: 'amber',
  warn: 'red',
  background: '#121212',
  text: '#e0e0e0',
  cardBackground: '#1e1e1e',
};
