import * as ITL from "isotolanguage";
import JSON5 from 'json5';
window.ITL = ITL;
class Locale {
  constructor(locale) {
    this.locale = locale;
  }
}
const files = ["colors", "common", "readme", "settings", "welcome"]
function bundledFiles(locale = "en-US") {
  if (locale !== "en-US") return {}
  const base = window.location.pathname.includes("/apps/") ? "../../" : "./"
  return Object.fromEntries(files.map(file => [file, new URL(`${base}assets/defaultlocales/${file}.json`, window.location.href).href]))
}
const localeNames = {
  "key": { name: "DebugKey", nativeName: "DebugKey" },
  "index": { name: "DebugIndex", nativeName: "DebugIndex" },
  "ar": { name: "Arabic", nativeName: "العربية" },
  "az": { name: "Azerbaijani", nativeName: "Azərbaycan Dili" },
  "bg": { name: "Bulgarian", nativeName: "Български" },
  "bs": { name: "Bosnian", nativeName: "Bosanski" },
  "zh-CN": { name: "Chinese (Simplified)", nativeName: "中文 (简体)" },
  "zh-TW": { name: "Chinese (Traditional)", nativeName: "中文 (繁體)" },
  "cs": { name: "Czech", nativeName: "Čeština" },
  "da": { name: "Danish", nativeName: "Dansk" },
  "nl": { name: "Dutch", nativeName: "Nederlands" },
  "fi": { name: "Finnish", nativeName: "Suomi" },
  "fr": { name: "French", nativeName: "Français" },
  "el": { name: "Greek", nativeName: "Ελληνικά" },
  "he": { name: "Hebrew", nativeName: "עברית" },
  "ja": { name: "Japanese", nativeName: "日本語" },
  "ko": { name: "Korean", nativeName: "한국어" },
  "pl": { name: "Polish", nativeName: "Polski" },
  "ro": { name: "Romanian", nativeName: "Română" },
  "ru": { name: "Russian", nativeName: "Русский" },
  "es-419": { name: "Spanish (Latin America)", nativeName: "Español (Latinoamérica)" },
  "es-ES": { name: "Spanish (Spain)", nativeName: "Español (España)" },
  "uk": { name: "Ukranian", nativeName: "Українська" }
}
window.bundledFiles = bundledFiles;
const bundledEnglish = {
  languageId: "en-US",
  translationProgress: 100,
  approvalProgress: 100,
  language: {
    id: "en-US",
    name: "English, United States",
    editorCode: "enus",
    twoLettersCode: "en",
    threeLettersCode: "eng",
    locale: "en-US",
    androidCode: "en-US",
    pluralCategoryNames: ["one", "other"],
    pluralRules: "(n != 1)",
    pluralExamples: ["1", "0, 2-999; 1.2, 2.07..."],
    textDirection: "ltr",
    dialectOf: "en"
  }
};
const localization = {
  setLanguage: () => {},
  getAllLanguages: async () => ({ "en-US": bundledEnglish }),
  getLanguage: async (languageId) => {
    if (languageId !== "en-US") return null
    const languageData = {}
    const responses = await Promise.all(
      Object.entries(bundledFiles(languageId)).map(async ([key, url]) => {
        const response = await fetch(url)
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`)
        return [key, await response.json()]
      })
    )
    responses.forEach(([key, data]) => languageData[key] = data)
    return languageData
  }
}
class LocaleManager {
  constructor() {
    window._i18n = window._i18n || {
      currentLocale: localStorage.getItem('language') || 'en-US',
      translations: {},
      availableLocales: {
        userLocales: [],
        debugLocales: ["key", "index"]
      }
    };
    this._observer = null;
  }
  toLowerCase(str) {
    const languageCode = window._i18n.currentLocale.split('-')[0];
    return str.toLocaleLowerCase(languageCode);
  }
  toUpperCase(str) {
    const languageCode = window._i18n.currentLocale.split('-')[0];
    return str.toLocaleUpperCase(languageCode);
  }
  async getAvailableLocales(refresh = false, debug = false) {
    const localesData = window._i18n.availableLocales || {};
    if (refresh || !Object.keys(localesData.userLocales).length) {
      const allLocales = (await localization.getAllLanguages()) || {};
      window._i18n.availableLocales.userLocales = allLocales
    }
    return window._i18n.availableLocales
  }
  getLocaleName(locale) {
    const localeCode = locale || window._i18n.currentLocale;

    if (locale == "lol" || locale == "lol-US") {
      return { name: "LOLCAT", nativeName: "LOLCAT" }
    }
    // First check if we have it in localeNames
    const simpleCode = localeCode.split('-')[0];
    if (localeNames[localeCode]) {
      return localeNames[localeCode];
    } else if (localeNames[simpleCode]) {
      return localeNames[simpleCode];
    }

    // Fall back to ITL lookup
    const info = ITL.isoInfo(localeCode);
    if (info["type"]) {
      if (info["country"]) {
        return { name: info.language.name + ` (${info.country.name})`, nativeName: info.language.original + ` (${info.country.original})` };
      }
      return { name: info.language.name, nativeName: info.language.original };
    } else {
      return { name: info.name, nativeName: info.original };
    }
  }
  async init(force = false, fallback = false) {
    try {
      if (window != window.parent && window.parent._i18n) {
        window._i18n.translations = window.parent._i18n.translations;
        window._i18n.defaultTranslations = window.parent._i18n.defaultTranslations;
      } else {
        const bundledTranslations = await localization.getLanguage("en-US");
        if (!bundledTranslations) throw new Error("Bundled English translations are unavailable");
        window._i18n.defaultTranslations = bundledTranslations;

        const isDebugLocale = window._i18n.availableLocales.debugLocales.includes(window._i18n.currentLocale);
        if (!isDebugLocale) window._i18n.currentLocale = "en-US";
        window._i18n.translations = isDebugLocale
          ? await localeStore.getLocaleJSON() || bundledTranslations
          : bundledTranslations;
        localStorage.setItem("language", window._i18n.currentLocale);
      }
    } catch (err) {
      if (fallback && window._i18n.currentLocale !== "en-US") {
        window._i18n.currentLocale = "en-US";
        await this.init(true, true);
        return;
      }
      console.error("Failed to load bundled translations:", err);
      throw err;
    }
    window.dispatchEvent(new CustomEvent("localeLoaded"));
  }

  t(key, params = {}) {
    // For "key" locale, return the key if it exists in translations
    if (window._i18n.currentLocale === 'key') {
      const keys = key.split('.');
      let value = window._i18n.translations;

      for (const k of keys) {
        value = value[k];
        if (!value) return 'undefined!';
      }
      return key;
    } else if (window._i18n.currentLocale === 'index') {
      const keys = key.split('.');
      let value = window._i18n.translations;
      let totalIndex = 0;
      let currentCount = 0;

      // Function to count all entries before this key
      const countEntries = (obj) => {
        for (const [k, v] of Object.entries(obj)) {
          if (typeof v === 'object') {
            countEntries(v);
          } else {
            currentCount++;
          }
        }
      };

      // Count entries until we find our key
      for (const k of keys) {
        if (!value[k]) return 'undefined!';

        // Count all entries in sibling objects before this key
        for (const [siblingKey, siblingValue] of Object.entries(value)) {
          if (siblingKey === k) break;
          currentCount = 0;
          countEntries(siblingValue);
          totalIndex += currentCount;
        }

        value = value[k];
      }

      return `@${keys[0]}-${totalIndex.toString().padStart(4, '0')}`;
    }

    // Original translation logic
    if (key in window._i18n.translations) {
      return window._i18n.translations[key];
    }
    if (key in window._i18n.translations) {
      return window._i18n.defaultTranslations[key];
    }
    if (!key) return 'undefined!'
    if (!key["split"]) return 'undefined!'
    const keys = key.split('.');
    var returnee = (() => {
      let value = window._i18n.translations;

      for (const k of keys) {
        value = value[k];
        returnee = value;
        if (!value) return 'undefined!';
      }
      return value
    })()
    if (returnee == "undefined!" && (window._i18n["defaultTranslations"] || (window.parent["_i18n"] ? window.parent._i18n["defaultTranslations"] : false))) {
      let value2 = window._i18n.defaultTranslations || window.parent._i18n.defaultTranslations;

      for (const k of keys) {
        //console.log("default", _i18n.defaultTranslations)

        value2 = value2[k];
        if (!value2) return 'undefined!';
      }
      returnee = value2
    }

    //console.log("returnee", returnee)
    return returnee.replace(/\{\{(\w+)\}\}/g, (_, param) => params[param] || '');
  }

  translateDOM() {
    // console.log('translateDOM');
    if (this._observer) {
      this._observer.disconnect();
    }

    const elements = document.querySelectorAll('[data-i18n],[data-i18n-init],[data-i18n-transform]');
    elements.forEach(el => this.translateElement(el));

    this._observer = new MutationObserver(mutations => {
      mutations.forEach(mutation => {
        // Handle added nodes
        if (mutation.type === 'childList') {
          mutation.addedNodes.forEach(node => {
            if (node.nodeType === 1 && node.hasAttribute('data-i18n')) {
              this.translateElement(node);
            }
          });
        }
        // Handle attribute changes
        else if (mutation.type === 'attributes' && (mutation.attributeName === 'data-i18n' || mutation.attributeName === 'data-i18n-params')) {
          this.translateElement(mutation.target);
        }
      });
    });

    this._observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-i18n', 'data-i18n-params'] // Only watch these attributes
    });
  }

  translateElement(el) {
    const params = {};

    const paramsAttr = el.getAttribute('data-i18n-params');
    if (paramsAttr) {
      try {
        Object.assign(params, JSON5.parse(paramsAttr));
      } catch (e) {
        console.warn('Invalid i18n params:', paramsAttr);
        throw e;
      }
    }
    const transform = el.getAttribute('data-i18n-transform');

    if (el.hasAttribute('data-i18n-init')) {
      let text = this.t(el.getAttribute('data-i18n-init'), params);

      // Handle text transformation if attribute exists
      if (transform) {
        switch (transform.toLowerCase()) {
          case 'lc':
            text = this.toLowerCase(text);
            break;
          case 'uc':
            text = this.toUpperCase(text);
            break;
        }
      }

      el.innerHTML = text;
      el.removeAttribute('data-i18n-init');
      return;
    }
    const key = el.getAttribute('data-i18n');
    //console.log("T AGAIN")
    var translation = this.t(key, params);
    //console.log("T TRANSLAT", translation)
    if (transform) {
      switch (transform.toLowerCase()) {
        case 'lc':
          translation = this.toLowerCase(translation);
          break;
        case 'uc':
          text = this.toUpperCase(translation);
          break;
      }
    }
    el.innerHTML = translation
  }

  async setLocale(locale, progressCallback = null) {
    await this.getAvailableLocales(true, true);
    const availableLocales = Object.keys(window._i18n.availableLocales.userLocales);
    if (!window._i18n.availableLocales.debugLocales.includes(locale) && !availableLocales.includes(locale)) {
      if (progressCallback) {
        await progressCallback({
          status: 'error',
          error: `Invalid locale: ${locale}`,
          availableLocales: availableLocales.concat(window._i18n.availableLocales.debugLocales)
        });
      }
      return false;
    }

    try {
      if (locale === "en-US") {
        const bundledTranslations = await localization.getLanguage(locale);
        if (!bundledTranslations) throw new Error("Bundled English translations are unavailable");
        window._i18n.translations = bundledTranslations;
        window._i18n.defaultTranslations = bundledTranslations;
      } else {
        if (!window._i18n.defaultTranslations) await this.init(true);
        window._i18n.translations = window._i18n.defaultTranslations;
      }

      await localeStore.setLocaleJSON(window._i18n.translations);
      window._i18n.currentLocale = locale;
      if (window.parent != window && window.parent._i18n) {
        window.parent._i18n.translations = window._i18n.translations;
        window.parent._i18n.defaultTranslations = window._i18n.defaultTranslations;
        window.parent._i18n.currentLocale = locale;
      }

      const isRTL = i18n.isRTL(locale);
      window.parent.GrooveBoard?.backendMethods?.setTextDirection(isRTL ? "rtl" : "ltr");
      localStorage.setItem('language', locale);
      this.translateDOM();

      if (progressCallback) {
        await progressCallback({ status: 'complete', locale });
      }
      window.dispatchEvent(new CustomEvent('localeChanged'));
      if (window.parent != window) window.parent.dispatchEvent(new CustomEvent('localeChanged'));
      return true;
    } catch (error) {
      if (progressCallback) {
        await progressCallback({ status: 'error', error: error.message });
      }
      console.error(`Failed to apply locale ${locale}:`, error);
      return false;
    }
  }

  getLocale() {
    return window._i18n.currentLocale;
  }
  isRTL(locale) {
    try {
      const loc = new Intl.Locale(locale);
      return loc.textInfo?.direction === 'rtl';
    } catch (e) {
      return false; // Fallback for invalid or unsupported locale
    }
  }
}

class LocaleStore {
  constructor() {
    this.dbName = 'localeDB';
    this.storeName = 'locales';
    this.db = null;
    this._initDB();
  }

  async _initDB() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, 1);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(this.storeName)) {
          db.createObjectStore(this.storeName);
        }
      };
    });
  }

  async setLocaleJSON(data) {
    await this._initDB();
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      const request = store.put(data, 'currentLocale');

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async getLocaleJSON() {
    await this._initDB();
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([this.storeName], 'readonly');
      const store = transaction.objectStore(this.storeName);
      const request = store.get('currentLocale');

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  async removeLocaleJSON() {
    await this._initDB();
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      const request = store.delete('currentLocale');

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }
}
const greetings = {
  entries: {
    "az": {
      "welcome": "Xoş gəldiniz",
      "welcome_back": "Yenidən xoş gəldiniz"
    },
    "bg": {
      "welcome": "Добре дошли",
      "welcome_back": "Добре дошли отново"
    },
    "de": {
      "welcome": "Willkommen",
      "welcome_back": "Willkommen zurück"
    },
    "es-419": {
      "welcome": "Bienvenido",
      "welcome_back": "Bienvenido de vuelta"
    },
    "es-ES": {
      "welcome": "Bienvenido",
      "welcome_back": "Bienvenido de vuelta"
    },
    "fi": {
      "welcome": "Tervetuloa",
      "welcome_back": "Tervetuloa takaisin"
    },
    "fr": {
      "welcome": "Bienvenue",
      "welcome_back": "Bienvenue de nouveau"
    },
    "hu": {
      "welcome": "Üdvözöljük",
      "welcome_back": "Üdv újra"
    },
    "lol": {
      "welcome": "Hai dere! Welcomz!",
      "welcome_back": "Ooh hai 'gain!"
    },
    "mk": {
      "welcome": "Добредојдовте",
      "welcome_back": "Добредојдовте назад"
    },
    "nl": {
      "welcome": "Welkom",
      "welcome_back": "Welkom terug"
    },
    "ro": {
      "welcome": "Bine ați venit",
      "welcome_back": "Bine ați revenit"
    },
    "ru": {
      "welcome": "Добро пожаловать",
      "welcome_back": "СДобро пожаловать обратно!"
    },
    "tr": {
      "welcome": "Hoş geldiniz",
      "welcome_back": "Tekrar hoş geldiniz"
    },
    "vi": {
      "welcome": "Chào mừng",
      "welcome_back": "Chào mừng trở lại"
    }
  },
  getRandomWelcome: function () {
    //Object.values(this.entries)
    //get random welcome from entries
    return Object.values(this.entries)[Math.floor(Object.keys(this.entries).length * Math.random())]
  }

}

const i18n = new LocaleManager();
const localeStore = new LocaleStore();
window.localeStore = localeStore
window.i18n = i18n
export default i18n;
export { LocaleStore, LocaleManager, i18n, localization, greetings };

