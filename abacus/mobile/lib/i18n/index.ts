import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';

import en from './locales/en.json';
import ru from './locales/ru.json';
import uz from './locales/uz.json';

const LANGUAGE_KEY = '@actra/language';

export const resources = {
  en: { translation: en },
  ru: { translation: ru },
  uz: { translation: uz },
};

export const languageNames: Record<string, string> = {
  en: 'English',
  ru: 'Русский',
  uz: "O'zbekcha",
};

i18n.use(initReactI18next).init({
  resources,
  lng: 'en',
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
  react: {
    useSuspense: false,
  },
});

// Load saved language preference
export async function loadSavedLanguage(): Promise<void> {
  try {
    const savedLang = await AsyncStorage.getItem(LANGUAGE_KEY);
    if (savedLang && ['en', 'ru', 'uz'].includes(savedLang)) {
      await i18n.changeLanguage(savedLang);
    }
  } catch (error) {
    console.error('Failed to load saved language:', error);
  }
}

// Save language preference
export async function setLanguage(lang: string): Promise<void> {
  try {
    await AsyncStorage.setItem(LANGUAGE_KEY, lang);
    await i18n.changeLanguage(lang);
  } catch (error) {
    console.error('Failed to save language:', error);
  }
}

export default i18n;











