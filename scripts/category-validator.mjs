/**
 * Merkezi Kategori ↔ Ürün Başlığı Doğrulayıcı
 *
 * Mağaza kategori sayfalarından (Vatan, N11, İtopya veya XML feed) yanlış kategoride
 * gelen ürünleri başlığına bakarak yakalar ve reddeder.
 */

const CATEGORY_RULES = {
  gpu: {
    must: /(ekran kart|geforce|radeon|rtx\s*[2345]\d{3}|gtx\s*1\d{3}|rx\s*[5679]\d{3}|gt\s*1030|arc\s*[ab]\d{3})/i,
    forbid: /(laptop|notebook|dizüstü|dizustu|hazır sistem|hazir sistem|oem|masaüstü|masaustu|anakart|motherboard|işlemci|islemci|monitör|monitor|klavye|mouse|kulaklık|kulaklik|güç kaynağı|power supply)/i,
  },
  cpu: {
    must: /(işlemci|islemci|ryzen|core\s*i[3579]|core\s*ultra|athlon|pentium|celeron|threadripper|xeon)/i,
    forbid: /(anakart|motherboard|laptop|notebook|dizüstü|dizustu|hazır sistem|hazir sistem|oem|masaüstü|masaustu|ekran kart|soğutucu|sogutucu|monitör|monitor|kasa|ram\b|ssd\b)/i,
  },
  motherboard: {
    must: /(anakart|motherboard|\b(a520|a620|b450|b550|b650|b760|b850|h510|h610|x570|x670|x870|z690|z790|z890)[a-z0-9-]*\b)/i,
    forbid: /(hazır sistem|hazir sistem|oem|masaüstü|masaustu|laptop|notebook|dizüstü|dizustu|ekran kart|işlemci|islemci|monitör|monitor|klavye|mouse|kulaklık|kulaklik)/i,
  },
  ram: {
    must: /(\bram\b|bellek|ddr[345]|so-?dimm|u-?dimm|ripjaws|vengeance|fury\s*beast|trident)/i,
    forbid: /(ekran kart|anakart|motherboard|işlemci|islemci|laptop|notebook.*(rtx|w11|freedos|inc|inç)|hazır sistem|hazir sistem|masaüstü|masaustu|\bssd\b|nvme|monitör|monitor)/i,
  },
  ssd: {
    must: /(\bssd\b|nvme|m\.2\s*22\d{2}|solid\s*state|okuma\s*\/\s*.*yazma)/i,
    forbid: /(laptop|notebook|dizüstü|dizustu|macbook|hazır sistem|hazir sistem|masaüstü|masaustu|el konsolu|anakart|motherboard|monitör|monitor|ekran kart|işlemci|islemci)/i,
  },
  psu: {
    must: /(güç kaynağı|guc kaynagi|power\s*supply|\bpsu\b|80\+\s*(white|bronze|silver|gold|platinum|titanium)|\b[4-9]\d{2}w\b|\b1\d{3}w\b)/i,
    forbid: /(mouse|fare|dpi|klavye|keyboard|kulaklık|kulaklik|monitör|monitor|ekran kart|anakart|laptop|notebook|kasa\b.*fan)/i,
  },
  case: {
    must: /(kasa|kasası|kasasi|kas\b|mid[\s-]?tower|full[\s-]?tower|mini[\s-]?tower|micro[\s-]?atx|e-?atx|mesh|akvaryum)/i,
    forbid: /(laptop|notebook|dizüstü|dizustu|el konsolu|monitör|monitor|anakart|ekran kart|mouse|klavye|kulaklık|kulaklik|sırt çantası|sirt cantasi)/i,
  },
  cooling: {
    must: /(soğutucu|sogutucu|sıvı|sivi|cooler|aio|liquid|termal\s*macun|thermal|fan\b|radyatör|radyator|kule\s*tipi|conductonaut|kryonaut|freezer|ısı\s*borulu|isi\s*borulu)/i,
    forbid: /(laptop|notebook|monitör|monitor|ekran kart|anakart|klavye|mouse|kulaklık|kulaklik|\bssd\b|\bpsu\b|güç kaynağı|power supply|80\+)/i,
  },
  monitor: {
    must: /(monitör|monitor|\b\d{2,3}\s*hz\b|fast\s*ips|rapid\s*ips|curved|qhd|wqhd|fhd|uhd|oled|va\s*panel|ips\s*panel)/i,
    forbid: /(\bssd\b|nvme|m\.2\s*2280|anakart|motherboard|ekran kart|işlemci|islemci|güç kaynağı|power supply|klavye|mouse|kulaklık|kulaklik|laptop|notebook|dizüstü|dizustu|el konsolu)/i,
  },
  keyboard: {
    must: /(klavye|keyboard|mekanik|tkl|switch|tuş\s*takımı|tus\s*takimi)/i,
    forbid: /(laptop|notebook|monitör|monitor|anakart|ekran kart|işlemci|islemci|kulaklık|kulaklik|\bssd\b)/i,
  },
  mouse: {
    must: /(mouse|fare|\bdpi\b|lightspeed|superlight|deathadder|viper|spatha|g502|g305)/i,
    forbid: /(klavye|keyboard|laptop(?!.*çanta)|notebook(?!.*(çanta|canta|sırt|sirt))|monitör|monitor|anakart|ekran kart|işlemci|islemci|güç kaynağı|power supply|kulaklık|kulaklik|hoparlör|hoparlor)/i,
  },
  headset: {
    must: /(kulaklık|kulaklik|headset|earphone|mikrofon|microphone|7\.1|surround|cloud\s*(ii|iii|2|3)|blackshark|arctis|kraken|yeti)/i,
    forbid: /(klavye|keyboard|mouse|fare|laptop|notebook|monitör|monitor|anakart|ekran kart|işlemci|islemci)/i,
  },
  laptop: {
    must: /(laptop|notebook|dizüstü|dizustu|macbook|ultrabook|vivobook|zenbook|ideapad|thinkpad|loq|legion|victus|omen|pavilion|excalibur|nirvana|aspire|nitro|predator|katana|cyborg|crosshair|prestige|thin\s*\d|tulpar|abra|tuf\s*gaming\s*[af]\d|rog\s*strix\s*g\d)/i,
    forbid: /(notebook\s*ram|so-?dimm|sırt\s*çantası|sirt\s*cantasi|laptop\s*çantası|soğutucu\s*stand|masaüstü|masaustu|hazır\s*sistem|hazir\s*sistem|all\s*in\s*one)/i,
  },
  prebuilt: {
    must: /(hazır\s*sistem|hazir\s*sistem|oem|masaüstü|masaustu|oyun\s*bilgisayar|all\s*in\s*one|proone|nirvana\s*[ad]|(?:r[3579]|ryzen|i[3579]|intel).*(?:rtx|rx|gtx|ssd).*(?:ram|ssd))/i,
    forbid: /(laptop|notebook|dizüstü|dizustu|macbook|el\s*konsolu|klavye|mouse|kulaklık|kulaklik)/i,
  },
};

export function isTitleValidForCategory(title, category) {
  const rule = CATEGORY_RULES[category];
  if (!rule) return true;
  const text = String(title || '').trim();
  if (!text) return false;
  if (rule.forbid.test(text)) return false;
  return rule.must.test(text);
}
