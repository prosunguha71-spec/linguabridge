const LIST = "en:English:en-US,es:Spanish:es-ES,ru:Russian:ru-RU,bn:Bengali:bn-IN,hi:Hindi:hi-IN,ta:Tamil:ta-IN,te:Telugu:te-IN,mr:Marathi:mr-IN,gu:Gujarati:gu-IN,kn:Kannada:kn-IN,ml:Malayalam:ml-IN,pa:Punjabi:pa-IN,or:Odia:or-IN,as:Assamese:as-IN,ur:Urdu:ur-PK,ne:Nepali:ne-NP,ar:Arabic:ar-SA,zh:Chinese:zh-CN,ja:Japanese:ja-JP,ko:Korean:ko-KR,fr:French:fr-FR,de:German:de-DE,it:Italian:it-IT,pt:Portuguese:pt-BR,nl:Dutch:nl-NL,sv:Swedish:sv-SE,pl:Polish:pl-PL,uk:Ukrainian:uk-UA,el:Greek:el-GR,tr:Turkish:tr-TR,fa:Persian:fa-IR,he:Hebrew:he-IL,th:Thai:th-TH,vi:Vietnamese:vi-VN,id:Indonesian:id-ID";

export const LANGUAGES = LIST.split(",").map((row) => {
  const [code, name, speech] = row.split(":");
  return { code, name, speech };
});

export const COMMON_LANGUAGES = LANGUAGES.map((l) => l.name);

export const languageName = (code) =>
  LANGUAGES.find((l) => l.code === code)?.name ?? "Not chosen";

export const speechCode = (code) => LANGUAGES.find((l) => l.code === code)?.speech;
