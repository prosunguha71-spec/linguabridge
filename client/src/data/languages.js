export const LANGUAGES = [
  { code: "en", name: "English", speech: "en-US" },
  { code: "es", name: "Spanish", speech: "es-ES" },
  { code: "ru", name: "Russian", speech: "ru-RU" },
];

export const COMMON_LANGUAGES = ["English", "Spanish", "Russian", "Bengali", "Hindi"];

export const languageName = (code) =>
  LANGUAGES.find((l) => l.code === code)?.name ?? "Not chosen";

export const speechCode = (code) => LANGUAGES.find((l) => l.code === code)?.speech;
