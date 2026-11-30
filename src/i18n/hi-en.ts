/* Hindi-English bilingual string pairs.
   Usage: t('key').hi / t('key').en                    */

export interface BiStr { hi: string; en: string }

export const strings: Record<string, BiStr> = {
  /* Nav */
  nav_home:     { hi: 'घर',    en: 'Home' },
  nav_bolo:     { hi: 'बोलो',  en: 'Speak' },
  nav_clusters: { hi: 'झुंड',  en: 'Clusters' },
  nav_deals:    { hi: 'सौदा',  en: 'Deals' },
  nav_me:       { hi: 'मेरा',  en: 'Me' },

  /* Home */
  tab_all:       { hi: 'सब',         en: 'All' },
  tab_rates:     { hi: 'मंडी भाव',   en: 'Mandi Rates' },
  tab_transport: { hi: 'गाड़ी',       en: 'Transport' },
  tab_seeds:     { hi: 'बीज',        en: 'Seeds' },
  tab_fert:      { hi: 'खाद',        en: 'Fertilizer' },

  rate_min:    { hi: 'न्यूनतम',   en: 'Min' },
  rate_modal:  { hi: 'मोडल',      en: 'Modal' },
  rate_max:    { hi: 'अधिकतम',   en: 'Max' },
  per_quintal: { hi: '/क्विंटल',  en: '/Quintal' },

  /* Voice */
  mic_label:    { hi: 'बोलो',                 en: 'Speak to Sabki Mandi' },
  mic_hint:     { hi: 'दबाएं और बोलें',       en: 'Tap and speak' },
  mic_listening:{ hi: 'सुन रहे हैं...',        en: 'Listening...' },
  mic_processing:{ hi: 'समझ रहे हैं...',      en: 'Processing...' },
  mic_tap_stop: { hi: 'रोकने के लिए दबाएं',   en: 'Tap to stop' },
  mic_error_perm:{ hi: 'माइक की अनुमति दें',  en: 'Please allow mic access' },
  mic_error_net: { hi: 'नेटवर्क नहीं मिला',   en: 'Network unavailable' },

  /* Post modal */
  field_crop:    { hi: 'फसल / सामान',   en: 'Crop / Item' },
  field_qty:     { hi: 'मात्रा',         en: 'Quantity' },
  field_date:    { hi: 'तारीख',          en: 'Target Date' },
  field_loc:     { hi: 'जगह / मंडी',    en: 'Location / Mandi' },
  intent_post:   { hi: 'बेचना / माँग',   en: 'Post' },
  intent_search: { hi: 'भाव देखो',       en: 'Search Rates' },
  btn_publish:   { hi: 'ठीक है, डाल दो', en: 'Publish' },
  btn_show_prices:{ hi: 'भाव दिखाओ',    en: 'Show Prices' },
  low_conf:      { hi: 'जाँचें',         en: 'Check' },

  /* Clusters */
  join_cluster:  { hi: 'झुंड में जुड़ो',  en: 'Join Cluster' },
  leave_cluster: { hi: 'जुड़ चुके हैं ✓', en: 'Joined · Leave' },
  savings:       { hi: 'आपकी बचत',        en: 'Your Savings' },
  solo:          { hi: 'अकेले',           en: 'Solo' },
  pooled:        { hi: 'झुंड',            en: 'Pooled' },

  /* Deal room */
  record:        { hi: 'रिकॉर्ड करो',           en: 'Record' },
  paste_trans:   { hi: 'ट्रांसक्रिप्ट पेस्ट',  en: 'Paste Transcript' },
  upload_audio:  { hi: 'ऑडियो नोट अपलोड',      en: 'Upload Audio Note' },
  load_sample:   { hi: 'सैंपल लोड करो',         en: 'Load Sample' },
  extract:       { hi: 'निकालो',                en: 'Extract Deal' },
  verified:      { hi: 'सत्यापित',              en: 'VERIFIED' },
  share_all:     { hi: 'सबको भेजो',             en: 'Share All' },
  save_deal:     { hi: 'सेव करो',               en: 'Save' },
  read_aloud:    { hi: 'पढ़कर सुनाओ',           en: 'Read Aloud' },

  /* Misc */
  sample_data:   { hi: 'नमूना डेटा',    en: 'Sample Data' },
  km_away:       { hi: 'किमी दूर',      en: 'km away' },
  verified_by:   { hi: 'किसानों ने सत्यापित किया', en: 'farmers verified' },
  call:          { hi: 'कॉल करो',       en: 'Call' },
  profit_winner: { hi: 'सबसे ज़्यादा मुनाफ़ा', en: 'Best Profit' },
  offline_msg:   { hi: 'नेटवर्क नहीं है — पुराना डेटा दिख रहा है', en: 'Offline — cached data' },
}

export function t(key: string): BiStr {
  return strings[key] ?? { hi: key, en: key }
}

/** Render bilingual label: Hindi large + English small */
export function biLabel(key: string, hiClass = '', enClass = ''): { hi: string; en: string } {
  return t(key)
}
