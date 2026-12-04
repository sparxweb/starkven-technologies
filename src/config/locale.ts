export type SupportedLanguage =
  | "en"
  | "hi"
  | "ar"
  | "fr"
  | "es"
  | "de"
  | "ja"
  | "en-US"
  | "en-GB"
  | "pt-BR"
  | "zh-CN"
  | "ko"
  | "it"
  | "nl"
  | "ru"
  | "tr"
  | "id"
  | "vi"
  | "th";

export type SupportedCurrency =
  | "INR"
  | "USD"
  | "AED"
  | "EUR"
  | "GBP"
  | "SAR"
  | "QAR"
  | "KWD"
  | "BHD"
  | "OMR"
  | "CAD"
  | "AUD"
  | "SGD"
  | "MYR"
  | "JPY"
  | "CNY"
  | "CHF"
  | "NZD"
  | "ZAR"
  | "KRW"
  | "BDT"
  | "PKR"
  | "NPR";

export interface LanguageOption {
  code: SupportedLanguage;
  label: string;
  nativeLabel: string;
  dir: "ltr" | "rtl";
  translationStatus: "complete" | "fallback_en";
}

export const SUPPORTED_LANGUAGES: readonly LanguageOption[] = [
  { code: "en", label: "English", nativeLabel: "English", dir: "ltr", translationStatus: "complete" },
  { code: "hi", label: "Hindi", nativeLabel: "हिन्दी", dir: "ltr", translationStatus: "complete" },
  { code: "ar", label: "Arabic", nativeLabel: "العربية", dir: "rtl", translationStatus: "complete" },
  { code: "fr", label: "French", nativeLabel: "Français", dir: "ltr", translationStatus: "complete" },
  { code: "es", label: "Spanish", nativeLabel: "Español", dir: "ltr", translationStatus: "complete" },
  { code: "de", label: "German", nativeLabel: "Deutsch", dir: "ltr", translationStatus: "complete" },
  { code: "ja", label: "Japanese", nativeLabel: "日本語", dir: "ltr", translationStatus: "complete" },
  { code: "en-US", label: "English (US)", nativeLabel: "English (US)", dir: "ltr", translationStatus: "complete" },
  { code: "en-GB", label: "English (UK)", nativeLabel: "English (UK)", dir: "ltr", translationStatus: "complete" },
  { code: "pt-BR", label: "Portuguese (Brazil)", nativeLabel: "Português (Brasil)", dir: "ltr", translationStatus: "fallback_en" },
  { code: "zh-CN", label: "Chinese (Simplified)", nativeLabel: "简体中文", dir: "ltr", translationStatus: "fallback_en" },
  { code: "ko", label: "Korean", nativeLabel: "한국어", dir: "ltr", translationStatus: "fallback_en" },
  { code: "it", label: "Italian", nativeLabel: "Italiano", dir: "ltr", translationStatus: "fallback_en" },
  { code: "nl", label: "Dutch", nativeLabel: "Nederlands", dir: "ltr", translationStatus: "fallback_en" },
  { code: "ru", label: "Russian", nativeLabel: "Русский", dir: "ltr", translationStatus: "fallback_en" },
  { code: "tr", label: "Turkish", nativeLabel: "Türkçe", dir: "ltr", translationStatus: "fallback_en" },
  { code: "id", label: "Indonesian", nativeLabel: "Bahasa Indonesia", dir: "ltr", translationStatus: "fallback_en" },
  { code: "vi", label: "Vietnamese", nativeLabel: "Tiếng Việt", dir: "ltr", translationStatus: "fallback_en" },
  { code: "th", label: "Thai", nativeLabel: "ไทย", dir: "ltr", translationStatus: "fallback_en" },
];

export const FULLY_TRANSLATED_LANGUAGES = SUPPORTED_LANGUAGES.filter(
  (l) => l.translationStatus === "complete"
);

export const SUPPORTED_CURRENCIES: ReadonlyArray<{
  code: SupportedCurrency;
  name: string;
  symbol: string;
  locale: string;
  decimals: number;
}> = [
  { code: "INR", name: "Indian Rupee", symbol: "₹", locale: "en-IN", decimals: 0 },
  { code: "USD", name: "US Dollar", symbol: "$", locale: "en-US", decimals: 2 },
  { code: "AED", name: "UAE Dirham", symbol: "AED", locale: "en-AE", decimals: 2 },
  { code: "EUR", name: "Euro", symbol: "€", locale: "en-IE", decimals: 2 },
  { code: "GBP", name: "British Pound", symbol: "£", locale: "en-GB", decimals: 2 },
  { code: "SAR", name: "Saudi Riyal", symbol: "SAR", locale: "en-SA", decimals: 2 },
  { code: "QAR", name: "Qatari Riyal", symbol: "QAR", locale: "en-QA", decimals: 2 },
  { code: "KWD", name: "Kuwaiti Dinar", symbol: "KWD", locale: "en-KW", decimals: 3 },
  { code: "BHD", name: "Bahraini Dinar", symbol: "BHD", locale: "en-BH", decimals: 3 },
  { code: "OMR", name: "Omani Rial", symbol: "OMR", locale: "en-OM", decimals: 3 },
  { code: "CAD", name: "Canadian Dollar", symbol: "CAD", locale: "en-CA", decimals: 2 },
  { code: "AUD", name: "Australian Dollar", symbol: "AUD", locale: "en-AU", decimals: 2 },
  { code: "SGD", name: "Singapore Dollar", symbol: "SGD", locale: "en-SG", decimals: 2 },
  { code: "MYR", name: "Malaysian Ringgit", symbol: "RM", locale: "en-MY", decimals: 2 },
  { code: "JPY", name: "Japanese Yen", symbol: "¥", locale: "ja-JP", decimals: 0 },
  { code: "CNY", name: "Chinese Yuan", symbol: "CN¥", locale: "zh-CN", decimals: 2 },
  { code: "CHF", name: "Swiss Franc", symbol: "CHF", locale: "de-CH", decimals: 2 },
  { code: "NZD", name: "New Zealand Dollar", symbol: "NZ$", locale: "en-NZ", decimals: 2 },
  { code: "ZAR", name: "South African Rand", symbol: "R", locale: "en-ZA", decimals: 2 },
  { code: "KRW", name: "South Korean Won", symbol: "₩", locale: "ko-KR", decimals: 0 },
  { code: "BDT", name: "Bangladeshi Taka", symbol: "৳", locale: "en-BD", decimals: 2 },
  { code: "PKR", name: "Pakistani Rupee", symbol: "PKR", locale: "en-PK", decimals: 2 },
  { code: "NPR", name: "Nepalese Rupee", symbol: "NPR", locale: "en-NP", decimals: 2 },
];

export interface CountryOption {
  code: string;
  name: string;
  flag: string;
  suggestedLanguage: SupportedLanguage;
  suggestedCurrency: SupportedCurrency;
  suggestedTimezone: string;
}

const PRIORITY_COUNTRIES: Record<
  string,
  { lang?: SupportedLanguage; curr?: SupportedCurrency; tz?: string }
> = {
  IN: { lang: "en", curr: "INR", tz: "Asia/Kolkata" },
  US: { lang: "en-US", curr: "USD", tz: "America/New_York" },
  AE: { lang: "ar", curr: "AED", tz: "Asia/Dubai" },
  SA: { lang: "ar", curr: "SAR", tz: "Asia/Riyadh" },
  QA: { lang: "ar", curr: "QAR", tz: "Asia/Qatar" },
  KW: { lang: "ar", curr: "KWD", tz: "Asia/Kuwait" },
  OM: { lang: "ar", curr: "OMR", tz: "Asia/Muscat" },
  BH: { lang: "ar", curr: "BHD", tz: "Asia/Bahrain" },
  EG: { lang: "ar", curr: "USD", tz: "Africa/Cairo" },
  GB: { lang: "en-GB", curr: "GBP", tz: "Europe/London" },
  SG: { lang: "en", curr: "SGD", tz: "Asia/Singapore" },
  MY: { lang: "en", curr: "MYR", tz: "Asia/Kuala_Lumpur" },
  CA: { lang: "en", curr: "CAD", tz: "America/Toronto" },
  AU: { lang: "en", curr: "AUD", tz: "Australia/Sydney" },
  JP: { lang: "ja", curr: "JPY", tz: "Asia/Tokyo" },
  CN: { lang: "zh-CN", curr: "CNY", tz: "Asia/Shanghai" },
  KR: { lang: "ko", curr: "KRW", tz: "Asia/Seoul" },
  DE: { lang: "de", curr: "EUR", tz: "Europe/Berlin" },
  AT: { lang: "de", curr: "EUR", tz: "Europe/Vienna" },
  CH: { lang: "de", curr: "CHF", tz: "Europe/Zurich" },
  FR: { lang: "fr", curr: "EUR", tz: "Europe/Paris" },
  BE: { lang: "fr", curr: "EUR", tz: "Europe/Brussels" },
  ES: { lang: "es", curr: "EUR", tz: "Europe/Madrid" },
  MX: { lang: "es", curr: "USD", tz: "America/Mexico_City" },
  AR: { lang: "es", curr: "USD", tz: "America/Argentina/Buenos_Aires" },
  CO: { lang: "es", curr: "USD", tz: "America/Bogota" },
  CL: { lang: "es", curr: "USD", tz: "America/Santiago" },
  IT: { lang: "en", curr: "EUR", tz: "Europe/Rome" },
  NL: { lang: "en", curr: "EUR", tz: "Europe/Amsterdam" },
  IE: { lang: "en", curr: "EUR", tz: "Europe/Dublin" },
  PT: { lang: "en", curr: "EUR", tz: "Europe/Lisbon" },
  NZ: { lang: "en", curr: "NZD", tz: "Pacific/Auckland" },
  ZA: { lang: "en", curr: "ZAR", tz: "Africa/Johannesburg" },
  BD: { lang: "en", curr: "BDT", tz: "Asia/Dhaka" },
  PK: { lang: "en", curr: "PKR", tz: "Asia/Karachi" },
  NP: { lang: "en", curr: "NPR", tz: "Asia/Kathmandu" },
};

// Complete ISO 3166-1 countries & territories (249 entries)
const ISO_COUNTRY_TUPLES: ReadonlyArray<[string, string]> = [
  ["AF", "Afghanistan"], ["AX", "Åland Islands"], ["AL", "Albania"], ["DZ", "Algeria"],
  ["AS", "American Samoa"], ["AD", "Andorra"], ["AO", "Angola"], ["AI", "Anguilla"],
  ["AQ", "Antarctica"], ["AG", "Antigua and Barbuda"], ["AR", "Argentina"], ["AM", "Armenia"],
  ["AW", "Aruba"], ["AU", "Australia"], ["AT", "Austria"], ["AZ", "Azerbaijan"],
  ["BS", "Bahamas"], ["BH", "Bahrain"], ["BD", "Bangladesh"], ["BB", "Barbados"],
  ["BY", "Belarus"], ["BE", "Belgium"], ["BZ", "Belize"], ["BJ", "Benin"],
  ["BM", "Bermuda"], ["BT", "Bhutan"], ["BO", "Bolivia"], ["BQ", "Bonaire, Sint Eustatius and Saba"],
  ["BA", "Bosnia and Herzegovina"], ["BW", "Botswana"], ["BV", "Bouvet Island"], ["BR", "Brazil"],
  ["IO", "British Indian Ocean Territory"], ["BN", "Brunei Darussalam"], ["BG", "Bulgaria"], ["BF", "Burkina Faso"],
  ["BI", "Burundi"], ["CV", "Cabo Verde"], ["KH", "Cambodia"], ["CM", "Cameroon"],
  ["CA", "Canada"], ["KY", "Cayman Islands"], ["CF", "Central African Republic"], ["TD", "Chad"],
  ["CL", "Chile"], ["CN", "China"], ["CX", "Christmas Island"], ["CC", "Cocos (Keeling) Islands"],
  ["CO", "Colombia"], ["KM", "Comoros"], ["CG", "Congo"], ["CD", "Congo, Democratic Republic of the"],
  ["CK", "Cook Islands"], ["CR", "Costa Rica"], ["CI", "Côte d'Ivoire"], ["HR", "Croatia"],
  ["CU", "Cuba"], ["CW", "Curaçao"], ["CY", "Cyprus"], ["CZ", "Czechia"],
  ["DK", "Denmark"], ["DJ", "Djibouti"], ["DM", "Dominica"], ["DO", "Dominican Republic"],
  ["EC", "Ecuador"], ["EG", "Egypt"], ["SV", "El Salvador"], ["GQ", "Equatorial Guinea"],
  ["ER", "Eritrea"], ["EE", "Estonia"], ["SZ", "Eswatini"], ["ET", "Ethiopia"],
  ["FK", "Falkland Islands"], ["FO", "Faroe Islands"], ["FJ", "Fiji"], ["FI", "Finland"],
  ["FR", "France"], ["GF", "French Guiana"], ["PF", "French Polynesia"], ["TF", "French Southern Territories"],
  ["GA", "Gabon"], ["GM", "Gambia"], ["GE", "Georgia"], ["DE", "Germany"],
  ["GH", "Ghana"], ["GI", "Gibraltar"], ["GR", "Greece"], ["GL", "Greenland"],
  ["GD", "Grenada"], ["GP", "Guadeloupe"], ["GU", "Guam"], ["GT", "Guatemala"],
  ["GG", "Guernsey"], ["GN", "Guinea"], ["GW", "Guinea-Bissau"], ["GY", "Guyana"],
  ["HT", "Haiti"], ["HM", "Heard Island and McDonald Islands"], ["VA", "Holy See"], ["HN", "Honduras"],
  ["HK", "Hong Kong"], ["HU", "Hungary"], ["IS", "Iceland"], ["IN", "India"],
  ["ID", "Indonesia"], ["IR", "Iran"], ["IQ", "Iraq"], ["IE", "Ireland"],
  ["IM", "Isle of Man"], ["IL", "Israel"], ["IT", "Italy"], ["JM", "Jamaica"],
  ["JP", "Japan"], ["JE", "Jersey"], ["JO", "Jordan"], ["KZ", "Kazakhstan"],
  ["KE", "Kenya"], ["KI", "Kiribati"], ["KP", "Korea, Democratic People's Republic of"], ["KR", "Korea, Republic of"],
  ["KW", "Kuwait"], ["KG", "Kyrgyzstan"], ["LA", "Lao People's Democratic Republic"], ["LV", "Latvia"],
  ["LB", "Lebanon"], ["LS", "Lesotho"], ["LR", "Liberia"], ["LY", "Libya"],
  ["LI", "Liechtenstein"], ["LT", "Lithuania"], ["LU", "Luxembourg"], ["MO", "Macao"],
  ["MG", "Madagascar"], ["MW", "Malawi"], ["MY", "Malaysia"], ["MV", "Maldives"],
  ["ML", "Mali"], ["MT", "Malta"], ["MH", "Marshall Islands"], ["MQ", "Martinique"],
  ["MR", "Mauritania"], ["MU", "Mauritius"], ["YT", "Mayotte"], ["MX", "Mexico"],
  ["FM", "Micronesia"], ["MD", "Moldova"], ["MC", "Monaco"], ["MN", "Mongolia"],
  ["ME", "Montenegro"], ["MS", "Montserrat"], ["MA", "Morocco"], ["MZ", "Mozambique"],
  ["MM", "Myanmar"], ["NA", "Namibia"], ["NR", "Nauru"], ["NP", "Nepal"],
  ["NL", "Netherlands"], ["NC", "New Caledonia"], ["NZ", "New Zealand"], ["NI", "Nicaragua"],
  ["NE", "Niger"], ["NG", "Nigeria"], ["NU", "Niue"], ["NF", "Norfolk Island"],
  ["MK", "North Macedonia"], ["MP", "Northern Mariana Islands"], ["NO", "Norway"], ["OM", "Oman"],
  ["PK", "Pakistan"], ["PW", "Palau"], ["PS", "Palestine, State of"], ["PA", "Panama"],
  ["PG", "Papua New Guinea"], ["PY", "Paraguay"], ["PE", "Peru"], ["PH", "Philippines"],
  ["PN", "Pitcairn"], ["PL", "Poland"], ["PT", "Portugal"], ["PR", "Puerto Rico"],
  ["QA", "Qatar"], ["RE", "Réunion"], ["RO", "Romania"], ["RU", "Russian Federation"],
  ["RW", "Rwanda"], ["BL", "Saint Barthélemy"], ["SH", "Saint Helena, Ascension and Tristan da Cunha"],
  ["KN", "Saint Kitts and Nevis"], ["LC", "Saint Lucia"], ["MF", "Saint Martin (French part)"],
  ["PM", "Saint Pierre and Miquelon"], ["VC", "Saint Vincent and the Grenadines"], ["WS", "Samoa"],
  ["SM", "San Marino"], ["ST", "Sao Tome and Principe"], ["SA", "Saudi Arabia"], ["SN", "Senegal"],
  ["RS", "Serbia"], ["SC", "Seychelles"], ["SL", "Sierra Leone"], ["SG", "Singapore"],
  ["SX", "Sint Maarten (Dutch part)"], ["SK", "Slovakia"], ["SI", "Slovenia"], ["SB", "Solomon Islands"],
  ["SO", "Somalia"], ["ZA", "South Africa"], ["GS", "South Georgia and the South Sandwich Islands"],
  ["SS", "South Sudan"], ["ES", "Spain"], ["LK", "Sri Lanka"], ["SD", "Sudan"],
  ["SR", "Suriname"], ["SJ", "Svalbard and Jan Mayen"], ["SE", "Sweden"], ["CH", "Switzerland"],
  ["SY", "Syrian Arab Republic"], ["TW", "Taiwan"], ["TJ", "Tajikistan"], ["TZ", "Tanzania"],
  ["TH", "Thailand"], ["TL", "Timor-Leste"], ["TG", "Togo"], ["TK", "Tokelau"],
  ["TO", "Tonga"], ["TT", "Trinidad and Tobago"], ["TN", "Tunisia"], ["TR", "Türkiye"],
  ["TM", "Turkmenistan"], ["TC", "Turks and Caicos Islands"], ["TV", "Tuvalu"], ["UG", "Uganda"],
  ["UA", "Ukraine"], ["AE", "United Arab Emirates"], ["GB", "United Kingdom"], ["US", "United States"],
  ["UM", "United States Minor Outlying Islands"], ["UY", "Uruguay"], ["UZ", "Uzbekistan"],
  ["VU", "Vanuatu"], ["VE", "Venezuela"], ["VN", "Viet Nam"], ["VG", "Virgin Islands (British)"],
  ["VI", "Virgin Islands (U.S.)"], ["WF", "Wallis and Futuna"], ["EH", "Western Sahara"],
  ["YE", "Yemen"], ["ZM", "Zambia"], ["ZW", "Zimbabwe"],
];

function countryCodeToFlag(code: string): string {
  return code
    .toUpperCase()
    .replace(/./g, (char) => String.fromCodePoint(127397 + char.charCodeAt(0)));
}

export const WORLD_COUNTRIES: readonly CountryOption[] = ISO_COUNTRY_TUPLES.map(
  ([code, name]) => {
    const preset = PRIORITY_COUNTRIES[code];
    return {
      code,
      name,
      flag: countryCodeToFlag(code),
      suggestedLanguage: preset?.lang ?? "en",
      suggestedCurrency: preset?.curr ?? "USD",
      suggestedTimezone: preset?.tz ?? "UTC",
    };
  }
);

export const VALID_COUNTRY_CODES = new Set(WORLD_COUNTRIES.map((c) => c.code));

export const COMMON_TIMEZONES: readonly string[] = [
  "Asia/Kolkata",
  "Asia/Dubai",
  "Asia/Riyadh",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Asia/Seoul",
  "Asia/Qatar",
  "Asia/Kuwait",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Europe/Madrid",
  "Europe/Amsterdam",
  "Europe/Rome",
  "Europe/Zurich",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Toronto",
  "America/Vancouver",
  "America/Mexico_City",
  "America/Sao_Paulo",
  "Australia/Sydney",
  "Australia/Melbourne",
  "Pacific/Auckland",
  "Africa/Cairo",
  "Africa/Johannesburg",
  "UTC",
];

export function isSupportedLanguage(val: unknown): val is SupportedLanguage {
  return (
    typeof val === "string" &&
    SUPPORTED_LANGUAGES.some((l) => l.code === val)
  );
}

export function isSupportedCurrency(val: unknown): val is SupportedCurrency {
  return (
    typeof val === "string" &&
    SUPPORTED_CURRENCIES.some((c) => c.code === val)
  );
}

export function isSupportedCountry(val: unknown): val is string {
  return typeof val === "string" && VALID_COUNTRY_CODES.has(val.toUpperCase());
}

export function getLanguageDir(lang: SupportedLanguage): "ltr" | "rtl" {
  return lang === "ar" ? "rtl" : "ltr";
}

export function getCountryByCode(code: string): CountryOption {
  const upper = code.trim().toUpperCase();
  return (
    WORLD_COUNTRIES.find((c) => c.code === upper) ??
    WORLD_COUNTRIES.find((c) => c.code === "IN")!
  );
}
