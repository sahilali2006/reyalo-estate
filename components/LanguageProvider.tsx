"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { Moon, Sun } from "lucide-react";

export type Lang = "en" | "hi";
export type Theme = "light" | "dark";

type LanguageContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
};

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => undefined,
  toggleLang: () => undefined,
  theme: "light",
  setTheme: () => undefined,
  toggleTheme: () => undefined,
});

export function useLanguage() {
  return useContext(LanguageContext);
}

const LANG_STORAGE_KEY = "reyalo-lang";
const THEME_STORAGE_KEY = "reyalo-theme";

const EN_TO_HI: Record<string, string> = {
  // Buy, Rent & Property Details extra
  "Explore rentals across Ghazipur, Varanasi and Lucknow. Filter by neighbourhood, type and monthly budget.":
    "गाज़ीपुर, वाराणसी और लखनऊ में किराए की प्रॉपर्टी खोजें। इलाका, प्रकार और मासिक बजट के अनुसार फ़िल्टर करें।",
  "Explore homes, land and commercial spaces across Ghazipur, Varanasi and Lucknow.":
    "गाज़ीपुर, वाराणसी और लखनऊ में घर, प्लॉट और कमर्शियल स्पेस देखें।",
  "Finding matching properties…": "मिलती-जुलती प्रॉपर्टी खोजी जा रही हैं…",
  "Showing sample properties while the live listing service is unavailable.":
    "लाइव लिस्टिंग सेवा अनुपलब्ध होने पर सैंपल प्रॉपर्टी दिखाई जा रही हैं।",
  "Loading more": "और लोड हो रहा है",
  "About this property": "इस प्रॉपर्टी के बारे में",
  "WhatsApp enquiry": "व्हाट्सऐप पूछताछ",
  "Schedule a site visit": "साइट विज़िट बुक करें",
  "Talk to the Reyalo team about this property.": "इस प्रॉपर्टी के बारे में रेयालो टीम से बात करें।",
  "Owner details are kept private. Our team handles every enquiry and visit.":
    "मालिक का नंबर गोपनीय रखा जाता है। हर पूछताछ और विज़िट हमारी टीम संभालती है।",
  "Your mobile number": "आपका मोबाइल नंबर",
  "Bedrooms": "बेडरूम",
  "Bathrooms": "बाथरूम",
  "Locality": "इलाका",
  "Listing": "श्रेणी",
  "Property ID": "प्रॉपर्टी आईडी",
  "Size": "आकार",
  "Visit requested": "विज़िट का अनुरोध दर्ज हुआ",
  "Sending": "भेजा जा रहा है",

  // Admin Panel
  "Workspace": "वर्कस्पेस",
  "Overview": "ओवरव्यू",
  "Properties": "प्रॉपर्टी",
  "Leads & CRM": "लीड्स और CRM",
  "Site visits": "साइट विज़िट",
  "Team": "टीम",
  "Deals": "डील्स",
  "Website content": "वेबसाइट कंटेंट",
  "View website": "वेबसाइट देखें",
  "Sign out": "साइन आउट",
  "Quick actions:": "त्वरित कार्य:",
  "Manage properties": "प्रॉपर्टी प्रबंधित करें",
  "Assign leads": "लीड्स सौंपें",
  "Confirm visits": "विज़िट कन्फ़र्म करें",
  "Employee portal": "कर्मचारी पोर्टल",
  "Recent activity": "हाल की गतिविधि",
  "Property submissions": "प्रॉपर्टी सबमिशन",
  "Add property": "प्रॉपर्टी जोड़ें",
  "Save property": "प्रॉपर्टी सेव करें",
  "Approve": "स्वीकृत करें",
  "Reject": "अस्वीकार करें",
  "Feature": "फ़ीचर करें",
  "Unfeature": "फ़ीचर हटाएँ",
  "Details": "विवरण",
  "pending": "लंबित",
  "approved": "स्वीकृत",
  "rejected": "अस्वीकृत",
  "archived": "संग्रहीत",
  "all": "सभी",
  "Owner": "मालिक",
  "Price & Size": "कीमत और आकार",
  "Status": "स्थिति",
  "Actions": "कार्रवाई",
  "Enquiries and CRM": "पूछताछ और CRM",
  "Customer": "ग्राहक",
  "Interest": "रुचि",
  "Assigned to": "सौंपा गया",
  "Follow-up note": "फ़ॉलो-अप नोट",
  "Add note": "नोट जोड़ें",
  "Edit note": "नोट बदलें",
  "Save note": "नोट सेव करें",
  "Cancel": "रद्द करें",
  "Team members": "टीम के सदस्य",
  "Add employee": "कर्मचारी जोड़ें",
  "Deals and commissions": "डील्स और कमीशन",
  "Record deal": "डील दर्ज करें",
  "Public website content": "पब्लिक वेबसाइट कंटेंट",
  "Save content": "कंटेंट सेव करें",

  // Top bar & Hero stats
  "Thoughtful property advice, right here in Uttar Pradesh": "उत्तर प्रदेश में भरोसेमंद प्रॉपर्टी सलाह, आपके अपने शहर में",
  "Have a question?": "कोई सवाल है?",
  "Local, by nature": "स्थानीय समझ",
  "We know these neighbourhoods": "हम इन इलाकों को करीब से जानते हैं",
  "People over paperwork": "कागज़ी झंझट से पहले भरोसा",
  "A simpler way to find your place": "अपनी जगह खोजने का आसान तरीका",
  "Here for the whole move": "हर कदम पर साथ",
  "From first look to key handover": "पहली विज़िट से चाबी मिलने तक",

  // Sell section & Footer extra
  "For owners, too": "प्रॉपर्टी मालिकों के लिए भी",
  "Ready for your": "क्या आप तैयार हैं",
  "next chapter?": "अगले कदम के लिए?",
  "Tell us a little about your property. We’ll take it from there — no account, no long forms, no fuss.":
    "अपनी प्रॉपर्टी की थोड़ी जानकारी दें। आगे की पूरी प्रक्रिया हमारी टीम संभालेगी — बिना अकाउंट, बिना लंबे फ़ॉर्म।",
  "Tell us about your property": "अपनी प्रॉपर्टी के बारे में बताएँ",
  "Just 2–3 minutes · No registration needed": "सिर्फ़ 2–3 मिनट · किसी रजिस्ट्रेशन की ज़रूरत नहीं",
  "Good things": "अच्छी शुरुआत",
  "start here.": "यहीं से होती है।",
  "REYALO ESTATE": "रेयालो एस्टेट",
  "Reyalo Estate": "रेयालो एस्टेट",
  "Buy a property": "प्रॉपर्टी खरीदें",
  "(c) 2026 Reyalo Estate. Made with care, right here.": "(c) 2026 रेयालो एस्टेट। यहीं से, पूरे भरोसे के साथ।",

  // Cities & Places
  "Varanasi": "वाराणसी",
  "Lucknow": "लखनऊ",
  "Ghazipur": "गाज़ीपुर",
  "Uttar Pradesh": "उत्तर प्रदेश",
  "Popular:": "लोकप्रिय:",
  "Try ‘a sunny 3 bed in Varanasi’": "खोजें ‘वाराणसी में 3 बेडरूम का घर’",
  "Homes selected": "सोच-समझकर",
  "with care": "चुने गए घर",
  "A few places to start": "शुरुआत के लिए कुछ चुनिंदा विकल्प",
  "Homes with a little": "ऐसे घर जिनमें",
  "something about them.": "कुछ ख़ास बात है।",
  "See every property": "सभी प्रॉपर्टी देखें",
  "THE REYALO WAY · FIND. BUY. SELL. INVEST.": "द रेयालो वे · खोजें. खरीदें. बेचें. निवेश करें.",
  "Find. Buy. Sell. Invest.": "खोजें. खरीदें. बेचें. निवेश करें.",
  "A little closer to home.": "आपके घर के थोड़ा और करीब।",
  "Made with care, right here.": "यहीं से, पूरे भरोसे के साथ।",
  "Thank you": "धन्यवाद",
  "We’ll take it": "अब आगे की ज़िम्मेदारी",
  "from here.": "हमारी है।",
  "Back to Reyalo": "रेयालो पर लौटें",
  "A simple first step": "एक आसान पहला कदम",
  "No account, no lengthy forms. A few details and our team will be in touch.":
    "न कोई अकाउंट, न लंबे फ़ॉर्म। बस कुछ जानकारी दें और हमारी टीम आपसे संपर्क करेगी।",
  "By continuing, you agree to be contacted by our Reyalo team.":
    "आगे बढ़कर आप हमारी रेयालो टीम द्वारा संपर्क किए जाने की सहमति देते हैं।",
  "Come see it for yourself": "ख़ुद आकर देखें",
  "Preferred date": "पसंदीदा तारीख",
  "Preferred time": "पसंदीदा समय",
  "Morning": "सुबह",
  "Afternoon": "दोपहर",
  "Evening": "शाम",
  "Choose time": "समय चुनें",
  "Done": "हो गया",
  "Name": "नाम",
  "e.g. Assi, Varanasi": "जैसे: अस्सी, वाराणसी",
  "e.g. 1,500 sq ft": "जैसे: 1,500 वर्ग फ़ीट",
  "A thoughtfully chosen house with room to make it your own. Get in touch with our local team to arrange a visit or ask us anything.":
    "सोच-समझकर चुना गया घर जिसे आप अपने हिसाब से सजा सकते हैं। विज़िट तय करने या किसी भी सवाल के लिए हमारी स्थानीय टीम से संपर्क करें।",
  "Explore homes across Uttar Pradesh": "उत्तर प्रदेश में घर देखें",
  "Browse rentals": "किराए के घर देखें",
  "Trusted local support": "भरोसेमंद स्थानीय सहयोग",
  "Verified listings": "सत्यापित लिस्टिंग",

  // Navigation & Header
  "Buy": "खरीदें",
  "Rent": "किराए पर",
  "Sell": "बेचें",
  "Home": "होम",
  "Our story": "हमारी कहानी",
  "Our Story": "हमारी कहानी",
  "Our Services": "हमारी सेवाएँ",
  "Our services": "हमारी सेवाएँ",
  "Contact": "संपर्क",
  "Contact Us": "संपर्क करें",
  "About Us": "हमारे बारे में",
  "About Reyalo Estate": "रेयालो एस्टेट के बारे में",
  "List your property": "प्रॉपर्टी लिस्ट करें",
  "List a property": "प्रॉपर्टी लिस्ट करें",

  // Hero & Home
  "A more personal way to find home": "घर खोजने का अपनापन भरा तरीका",
  "Find a place": "ऐसी जगह खोजें",
  "that feels like": "जो लगे बिल्कुल",
  "yours.": "आपकी अपनी।",
  "Quietly chosen homes, plots and spaces across Ghazipur, Varanasi and Lucknow — guided by people who know the streets.":
    "गाज़ीपुर, वाराणसी और लखनऊ में चुने हुए घर, प्लॉट और स्पेस — स्थानीय जानकार टीम के साथ।",
  "Explore homes": "घर देखें",
  "Search city, area or property": "शहर, इलाका या प्रॉपर्टी खोजें",
  "All cities": "सभी शहर",
  "All homes": "सभी प्रॉपर्टी",
  "All property types": "सभी प्रकार",
  "Commercial": "कमर्शियल",
  "House": "मकान",
  "Apartment": "फ़्लैट",
  "Plot": "प्लॉट",
  "House / Villa": "मकान / विला",
  "Flat / Apartment": "फ़्लैट / अपार्टमेंट",
  "Plot / Land": "प्लॉट / ज़मीन",
  "Commercial space": "कमर्शियल स्पेस",
  "Min. price ₹": "न्यूनतम ₹",
  "Max. price ₹": "अधिकतम ₹",
  "Min monthly ₹": "न्यूनतम किराया ₹",
  "Max monthly ₹": "अधिकतम किराया ₹",
  "Sort": "क्रम",
  "Sort by": "क्रम",
  "Newest": "नवीनतम",
  "Price: low to high": "कीमत: कम से ज़्यादा",
  "Price: high to low": "कीमत: ज़्यादा से कम",
  "Refine your search": "अपनी खोज को बेहतर बनाएँ",
  "Clear search": "खोज साफ़ करें",
  "Clear filters": "फ़िल्टर साफ़ करें",
  "No places found just yet.": "अभी कोई प्रॉपर्टी नहीं मिली।",
  "No matching places found.": "कोई मिलती-जुलती प्रॉपर्टी नहीं मिली।",
  "Try another city or category and we’ll keep looking.": "दूसरा शहर या श्रेणी चुनें, हम आगे खोजेंगे।",
  "Adjust a filter or clear the search to see more listings.": "ज़्यादा प्रॉपर्टी देखने के लिए फ़िल्टर बदलें या साफ़ करें।",

  // Property Cards & Details
  "Featured": "फ़ीचर्ड",
  "Verified listing": "सत्यापित लिस्टिंग",
  "For rent": "किराए के लिए",
  "For sale": "बिक्री के लिए",
  "Ready to move": "रहने के लिए तैयार",
  "High visibility": "प्रमुख लोकेशन",
  "Verified location": "सत्यापित लोकेशन",
  "View details": "विवरण देखें",
  "Full details": "पूरा विवरण",
  "Schedule a visit": "विज़िट बुक करें",
  "Call now": "अभी कॉल करें",
  "Share on WhatsApp": "व्हाट्सऐप पर शेयर करें",
  "Copy link": "लिंक कॉपी करें",
  "Link copied": "लिंक कॉपी हुआ",
  "Property details": "प्रॉपर्टी विवरण",
  "Amenities": "सुविधाएँ",
  "Similar properties": "मिलती-जुलती प्रॉपर्टी",
  "Plan a visit.": "विज़िट प्लान करें।",
  "Request a visit": "विज़िट का अनुरोध करें",
  "Back to rentals": "किराए की लिस्टिंग पर लौटें",
  "Back to properties for sale": "बिक्री की लिस्टिंग पर लौटें",
  "Video": "वीडियो",

  // Our Story section
  "We know a house": "हम जानते हैं कि घर",
  "is never": "सिर्फ़ ईंट-पत्थर",
  "just a house.": "का मकान नहीं होता।",
  "A home is more than an address.": "घर सिर्फ़ एक पता नहीं, एक एहसास है।",
  "It’s Sunday mornings, a longer table, and the quiet relief of holding the first key of your own. We built Reyalo Estate because finding a home, plot, or rental in Uttar Pradesh shouldn’t mean chasing outdated listings or unverified promises.":
    "यह सुकून भरी सुबह, परिवार का साथ और अपने पहले घर की चाबी थामने की खुशी है। हमने रेयालो एस्टेट इसलिए बनाया ताकि यूपी में घर, प्लॉट या किराए की जगह ढूँढना आसान और भरोसेमंद हो।",
  "As a local team working on the ground across Ghazipur, Varanasi, and Lucknow, we listen first, review every submission before it goes live, and stay beside you from the first call to the moment you walk in.":
    "गाज़ीपुर, वाराणसी और लखनऊ में ज़मीन पर काम करने वाली हमारी टीम हर लिस्टिंग को ध्यान से जाँचती है और पहली कॉल से लेकर चाबी मिलने तक आपके साथ रहती है।",
  "Read our full story": "पूरी कहानी पढ़ें",
  "Talk to our team": "टीम से बात करें",
  "Call our team": "टीम को कॉल करें",
  "Your neighbourhood property people": "आपके अपने इलाके के प्रॉपर्टी सलाहकार",
  "Every listing checked": "हर लिस्टिंग की जाँच",
  "Owner submissions are reviewed by our team before appearing in public search, keeping details clear and reliable.":
    "पब्लिक सर्च में आने से पहले हमारी टीम हर प्रॉपर्टी की जाँच करती है ताकि जानकारी साफ़ और भरोसेमंद रहे।",
  "Multi-photo & video tours": "फ़ोटो और वीडियो टूर",
  "Browse multiple photos and walkthrough videos so you get a real feel for the space before booking a site visit.":
    "विज़िट बुक करने से पहले कई फ़ोटो और वॉकथ्रू वीडियो देखकर प्रॉपर्टी को अच्छी तरह समझें।",
  "On-ground in 3 cities": "3 शहरों में स्थानीय टीम",
  "Dedicated local support across Ghazipur, Varanasi, and Lucknow—from shortlisted visits to final discussions.":
    "गाज़ीपुर, वाराणसी और लखनऊ में साइट विज़िट से लेकर आख़िरी बातचीत तक पूरा स्थानीय सहयोग।",

  // Cities & Sell section
  "Places we call home": "हमारे अपने शहर",
  "Local looks good": "स्थानीय समझ का",
  "on you.": "भरोसा आपके साथ।",
  "From the old lanes of Varanasi to a quieter corner in Lucknow, we’ll help you find your kind of place.":
    "वाराणसी की गलियों से लेकर लखनऊ के शांत इलाकों तक, हम आपकी पसंद की जगह खोजने में मदद करते हैं।",
  "Have a place to sell or rent?": "प्रॉपर्टी बेचनी या किराए पर देनी है?",
  "Tell us about": "अपनी प्रॉपर्टी के",
  "your property.": "बारे में बताएँ।",
  "Continue": "आगे बढ़ें",
  "What would you like to do?": "आप क्या करना चाहते हैं?",
  "Select one": "एक चुनें",
  "Sell my property": "प्रॉपर्टी बेचनी है",
  "Rent my property": "प्रॉपर्टी किराए पर देनी है",
  "Property type": "प्रॉपर्टी का प्रकार",
  "Choose type": "प्रकार चुनें",
  "City": "शहर",
  "Choose city": "शहर चुनें",
  "Area or locality": "इलाका या मोहल्ला",
  "Expected price (₹)": "अपेक्षित कीमत (₹)",
  "Property size": "प्रॉपर्टी का आकार",
  "Photos & videos (optional)": "फ़ोटो और वीडियो (वैकल्पिक)",
  "Your name": "आपका नाम",
  "Mobile number": "मोबाइल नंबर",
  "Email address": "ईमेल पता",
  "Select 1 or more photos": "फ़ोटो चुनें",
  "Add more photos": "और फ़ोटो जोड़ें",
  "Add property video": "वीडियो जोड़ें",
  "Add another video": "और वीडियो जोड़ें",
  "The right place doesn’t just fit your life.": "सही घर सिर्फ़ आपकी ज़रूरत नहीं,",
  "It makes a little more room for it.": "आपकी ज़िंदगी के लिए थोड़ी और जगह बनाता है।",

  // Footer & Policies
  "Find your place": "अपनी जगह खोजें",
  "Get to know us": "हमारे बारे में",
  "Company": "कंपनी",
  "Policies": "नीतियाँ",
  "Contact our team": "टीम से संपर्क करें",
  "Buy a home": "घर खरीदें",
  "Find a rental": "किराए का घर खोजें",
  "Contact the Reyalo team": "रेयालो टीम से संपर्क करें",
  "Privacy Policy": "गोपनीयता नीति",
  "Privacy policy": "गोपनीयता नीति",
  "Terms & Conditions": "नियम और शर्तें",
  "Terms & conditions": "नियम और शर्तें",
  "Property Disclaimer": "प्रॉपर्टी अस्वीकरण",
  "Property disclaimer": "प्रॉपर्टी अस्वीकरण",
  "Privacy": "गोपनीयता",
  "Terms": "नियम",
  "Uttar Pradesh, India": "उत्तर प्रदेश, भारत",
  "Close to home.": "आपके घर के करीब।",
  "Local property guidance across Ghazipur, Varanasi and Lucknow.":
    "गाज़ीपुर, वाराणसी और लखनऊ में स्थानीय प्रॉपर्टी मार्गदर्शन।",

  // Buy / Rent / Info page headers
  "Rent a place": "किराए पर ऐसी जगह",
  "that feels like home.": "जो घर जैसी लगे।",
  "Find a home": "ऐसा घर खोजें",
  "to call your own.": "जिसे अपना कह सकें।",
  "Load more places": "और प्रॉपर्टी देखें",
  "Good guidance for": "आपके अगले कदम के लिए",
  "your next move.": "सही मार्गदर्शन।",
  "Rooted here.": "यहीं से जुड़े हैं।",
  "Ready to help.": "मदद के लिए तैयार।",
  "Your details deserve": "आपकी जानकारी की",
  "care and respect.": "पूरी सुरक्षा और सम्मान।",
  "Clear expectations": "स्पष्ट नियम और",
  "make better moves.": "बेहतर शुरुआत।",
  "Make every decision": "हर फ़ैसला लें",
  "with verified details.": "पूरी जाँच-पड़ताल के साथ।",
};

const originalTextMap = new WeakMap<Text, string>();
const originalPlaceholderMap = new WeakMap<HTMLElement, string>();

function shouldSkipElement(el: Element | null): boolean {
  if (!el) return true;
  if (el.closest("[data-no-translate='true']")) return true;
  const tag = el.tagName;
  return tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT" || tag === "CODE" || tag === "PRE";
}

const PHRASE_REPLACEMENTS: [RegExp, string][] = [
  [/\bUttar Pradesh\b/gi, "उत्तर प्रदेश"],
  [/\bVaranasi\b/g, "वाराणसी"],
  [/\bLucknow\b/g, "लखनऊ"],
  [/\bGhazipur\b/g, "गाज़ीपुर"],
  [/\bGhazipur City\b/g, "गाज़ीपुर सिटी"],
  [/\bSushant Golf City\b/g, "सुशांत गोल्फ सिटी"],
  [/\bIndira Nagar\b/g, "इंदिरा नगर"],
  [/\bMahubia Bagh\b/g, "महुबिया बाग़"],
  [/\bAssi\b/g, "अस्सी"],
  [/\bIndia\b/g, "भारत"],
  [/\bHouse \/ Villa\b/g, "मकान / विला"],
  [/\bFlat \/ Apartment\b/g, "फ़्लैट / अपार्टमेंट"],
  [/\bPlot \/ Land\b/g, "प्लॉट / ज़मीन"],
  [/\bCommercial space\b/g, "कमर्शियल स्पेस"],
  [/\bsq\.?\s*ft\b/gi, "वर्ग फ़ीट"],
  [/\/\s*mo\b/g, "/ माह"],
  [/\bLakh\b/g, "लाख"],
  [/\bCr\b/g, "करोड़"],
  [/\bbeds?\b/g, "बेडरूम"],
  [/\bbaths?\b/g, "बाथरूम"],
];

function translateDynamic(trimmed: string): string | null {
  let match = trimmed.match(/^(\d+)\s+places to explore$/i);
  if (match) return `${match[1]} प्रॉपर्टी देखें`;

  match = trimmed.match(/^(\d+)\s+thoughtfully chosen places$/i);
  if (match) return `${match[1]} चुनिंदा प्रॉपर्टी`;

  match = trimmed.match(/^(\d+)\s+propert(?:y|ies)\s+found$/i);
  if (match) return `${match[1]} प्रॉपर्टी मिलीं`;

  match = trimmed.match(/^Explore all (buy|rent|commercial) properties$/i);
  if (match) {
    const map: Record<string, string> = { buy: "खरीदने की", rent: "किराए की", commercial: "कमर्शियल" };
    return `सभी ${map[match[1].toLowerCase()] || ""} प्रॉपर्टी देखें`;
  }

  match = trimmed.match(/^(0\d+)\s*\/\s*TRUSTED REVIEW$/i);
  if (match) return `${match[1]} / विश्वसनीय समीक्षा`;

  match = trimmed.match(/^(0\d+)\s*\/\s*CLEAR PREVIEWS$/i);
  if (match) return `${match[1]} / स्पष्ट प्रीव्यू`;

  match = trimmed.match(/^(0\d+)\s*\/\s*LOCAL GUIDANCE$/i);
  if (match) return `${match[1]} / स्थानीय मार्गदर्शन`;

  let updated = trimmed;
  for (const [pattern, replacement] of PHRASE_REPLACEMENTS) {
    updated = updated.replace(pattern, replacement);
  }
  return updated !== trimmed ? updated : null;
}

function translateText(raw: string, lang: Lang): string {
  const leading = raw.match(/^\s*/)?.[0] ?? "";
  const trailing = raw.match(/\s*$/)?.[0] ?? "";
  const trimmed = raw.trim();
  if (!trimmed) return raw;

  if (lang === "hi") {
    const exact = EN_TO_HI[trimmed];
    if (exact) return `${leading}${exact}${trailing}`;
    const dynamic = translateDynamic(trimmed);
    if (dynamic) return `${leading}${dynamic}${trailing}`;
  }
  return raw;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  const [theme, setThemeState] = useState<Theme>("light");

  useEffect(() => {
    try {
      const savedLang = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (savedLang === "hi" || savedLang === "en") setLangState(savedLang);
      const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === "dark" || savedTheme === "light") setThemeState(savedTheme);
    } catch {
      // ignore storage errors
    }
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === "en" ? "hi" : "en");
  }, [lang, setLang]);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "light" ? "dark" : "light");
  }, [theme, setTheme]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;

    let applying = false;

    const applyToTree = (root: Node) => {
      if (applying) return;
      applying = true;
      try {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        let node = walker.nextNode() as Text | null;
        while (node) {
          if (!shouldSkipElement(node.parentElement)) {
            const currentVal = node.nodeValue ?? "";
            if (!originalTextMap.has(node)) {
              originalTextMap.set(node, currentVal);
            }
            const orig = originalTextMap.get(node) ?? currentVal;
            const nextVal = lang === "hi" ? translateText(orig, "hi") : orig;
            if (currentVal !== nextVal) {
              node.nodeValue = nextVal;
            }
          }
          node = walker.nextNode() as Text | null;
        }

        if (root instanceof Element || root instanceof Document) {
          const inputs = root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input[placeholder], textarea[placeholder]");
          inputs.forEach((el) => {
            if (shouldSkipElement(el)) return;
            if (!originalPlaceholderMap.has(el)) {
              originalPlaceholderMap.set(el, el.placeholder);
            }
            const orig = originalPlaceholderMap.get(el) ?? el.placeholder;
            const nextPlaceholder = lang === "hi" ? translateText(orig, "hi") : orig;
            if (el.placeholder !== nextPlaceholder) {
              el.placeholder = nextPlaceholder;
            }
          });
        }
      } finally {
        applying = false;
      }
    };

    applyToTree(document.body);

    const observer = new MutationObserver((mutations) => {
      if (applying || lang !== "hi") return;
      for (const mutation of mutations) {
        if (mutation.type === "childList") {
          mutation.addedNodes.forEach((added) => applyToTree(added));
        }
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, theme, setTheme, toggleTheme }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function LanguageToggle({ className = "" }: { className?: string }) {
  const { lang, setLang } = useLanguage();

  return (
    <div
      data-no-translate="true"
      role="group"
      aria-label="Select language"
      className={`inline-flex items-center gap-0.5 rounded-full border border-white/20 bg-deep/70 p-0.5 text-[11px] font-semibold backdrop-blur-md ${className}`}
    >
      <button
        type="button"
        onClick={() => setLang("en")}
        className={`rounded-full px-2.5 py-1 transition ${
          lang === "en" ? "bg-white text-forest shadow-sm" : "text-white/85 hover:text-white"
        }`}
      >
        English
      </button>
      <button
        type="button"
        onClick={() => setLang("hi")}
        className={`rounded-full px-2.5 py-1 transition ${
          lang === "hi" ? "bg-gold-light text-deep shadow-sm" : "text-white/85 hover:text-white"
        }`}
      >
        हिंदी
      </button>
    </div>
  );
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, toggleTheme } = useLanguage();

  return (
    <button
      type="button"
      data-no-translate="true"
      onClick={toggleTheme}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      title={theme === "dark" ? "Light mode" : "Dark mode"}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-deep/70 text-gold-light backdrop-blur-md transition hover:bg-deep/90 ${className}`}
    >
      {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
    </button>
  );
}

export function SiteControls({ className = "" }: { className?: string }) {
  return (
    <div data-no-translate="true" className={`inline-flex items-center gap-2 ${className}`}>
      <LanguageToggle />
      <ThemeToggle />
    </div>
  );
}
