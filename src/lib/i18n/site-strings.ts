export type SiteLanguage = "en" | "hi";

export interface SiteStrings {
  nav: {
    catalogue: string;
    about: string;
    hours: string;
    contact: string;
    call: string;
    whatsapp: string;
    licences: string;
    gallery: string;
  };
  hero: {
    viewCatalogue: string;
    whatsappUs: string;
    callNow: string;
    verifiedInfo: string;
    hospitalBadge: string;
    retailBadge: string;
    publishedStockNote: string;
  };
  sections: {
    about: string;
    aboutFallback: string;
    hours: string;
    closed: string;
    noHours: string;
    ownerTitle: string;
    ownerRole: string;
    galleryTitle: string;
    gallerySubtitle: string;
    licenceTitle: string;
    pharmacistTitle: string;
    hospitalDetailsTitle: string;
    department: string;
    registration: string;
    licenceNo: string;
    licenceType: string;
    holder: string;
    authority: string;
    regNo: string;
    council: string;
    contactTitle: string;
    contactSubtitle: string;
    phoneLabel: string;
    whatsappLabel: string;
    emailLabel: string;
    addressLabel: string;
    openMaps: string;
    faqTitle: string;
  };
  catalogue: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allCategories: string;
    lastUpdated: string;
    notPublishedYet: string;
    staleNotice: string;
    disclaimer: string;
    noResults: string;
    inStock: string;
    lowStock: string;
    outOfStock: string;
    onRequest: string;
    prev: string;
    next: string;
    pageOf: string;
    medicine: string;
    strength: string;
    category: string;
    price: string;
    status: string;
    manufacturer: string;
    generic: string;
    brand: string;
    ptr: string;
    ptc: string;
  };
  days: Record<string, string>;
  verification: Record<string, string>;
  footer: {
    poweredBy: string;
    rightsReserved: string;
    disclaimerTitle: string;
    disclaimerBody: string;
  };
}

const EN_STRINGS: SiteStrings = {
  nav: {
    catalogue: "Medicines",
    about: "About",
    hours: "Hours",
    contact: "Contact",
    call: "Call",
    whatsapp: "WhatsApp",
    licences: "Licences",
    gallery: "Photos",
  },
  hero: {
    viewCatalogue: "Browse Medicines",
    whatsappUs: "WhatsApp Us",
    callNow: "Call Now",
    verifiedInfo: "Published Pharmacy Info",
    hospitalBadge: "Hospital Pharmacy",
    retailBadge: "Retail Medical Store",
    publishedStockNote: "Availability shown reflects our latest published snapshot.",
  },
  sections: {
    about: "About Our Pharmacy",
    aboutFallback:
      "We are committed to serving our community with accurate pharmacy information, verified contact channels, and regularly published stock updates.",
    hours: "Operating Hours",
    closed: "Closed",
    noHours: "Contact pharmacy for timings.",
    ownerTitle: "From the Owner",
    ownerRole: "Pharmacy Proprietor",
    galleryTitle: "Inside Our Pharmacy",
    gallerySubtitle: "Clean shelves, organized counters, and reliable service.",
    licenceTitle: "Drug Licence Details",
    pharmacistTitle: "Registered Pharmacist",
    hospitalDetailsTitle: "Hospital Pharmacy Information",
    department: "Department",
    registration: "Hospital Registration",
    licenceNo: "Licence No.",
    licenceType: "Type",
    holder: "Holder",
    authority: "Authority",
    regNo: "Reg. No.",
    council: "Council",
    contactTitle: "Visit & Contact Us",
    contactSubtitle: "Call, message on WhatsApp, or visit our counter directly.",
    phoneLabel: "Phone",
    whatsappLabel: "WhatsApp",
    emailLabel: "Email",
    addressLabel: "Address",
    openMaps: "Open in Google Maps",
    faqTitle: "Frequently Asked Questions",
  },
  catalogue: {
    title: "Published Medicine Catalogue",
    subtitle: "Search medicines from our latest published stock snapshot.",
    searchPlaceholder: "Search medicine, brand, or generic salt...",
    allCategories: "All Categories",
    lastUpdated: "Last updated",
    notPublishedYet: "Catalogue has not been published yet.",
    staleNotice: "Please confirm live availability at the pharmacy counter before visiting.",
    disclaimer:
      "Displayed stock is based on the latest published update and does not guarantee real-time counter availability.",
    noResults: "No matching medicines found.",
    inStock: "In Stock",
    lowStock: "Low Stock",
    outOfStock: "Out of Stock",
    onRequest: "On Request",
    prev: "Previous",
    next: "Next",
    pageOf: "of",
    medicine: "Medicine",
    strength: "Strength",
    category: "Category",
    price: "MRP",
    status: "Availability",
    manufacturer: "Manufacturer",
    generic: "Generic",
    brand: "Brand",
    ptr: "PTR",
    ptc: "PTC",
  },
  days: {
    Monday: "Monday",
    Tuesday: "Tuesday",
    Wednesday: "Wednesday",
    Thursday: "Thursday",
    Friday: "Friday",
    Saturday: "Saturday",
    Sunday: "Sunday",
    Mon: "Mon",
    Tue: "Tue",
    Wed: "Wed",
    Thu: "Thu",
    Fri: "Fri",
    Sat: "Sat",
    Sun: "Sun",
  },
  verification: {
    not_submitted: "Not Submitted",
    pending_review: "Pending Platform Review",
    verified: "Reviewed on Platform",
    rejected: "Review Rejected",
    expired: "Expired",
    reverification_required: "Reverification Required",
  },
  footer: {
    poweredBy: "Powered by",
    rightsReserved: "All rights reserved.",
    disclaimerTitle: "Information Notice",
    disclaimerBody:
      "This website provides pharmacy contact details, published licence information, and periodic stock snapshots only. It does not offer medical diagnosis, dosage recommendations, or online medicine ordering.",
  },
};

const HI_STRINGS: SiteStrings = {
  nav: {
    catalogue: "दवाइयाँ",
    about: "हमारे बारे में",
    hours: "समय",
    contact: "संपर्क",
    call: "कॉल करें",
    whatsapp: "WhatsApp",
    licences: "लाइसेंस",
    gallery: "फ़ोटो",
  },
  hero: {
    viewCatalogue: "दवाइयों की सूची देखें",
    whatsappUs: "WhatsApp करें",
    callNow: "अभी कॉल करें",
    verifiedInfo: "प्रकाशित फार्मेसी जानकारी",
    hospitalBadge: "अस्पताल फार्मेसी",
    retailBadge: "मेडिकल स्टोर",
    publishedStockNote: "दिखाई गई उपलब्धता नवीनतम प्रकाशित स्टॉक पर आधारित है।",
  },
  sections: {
    about: "हमारी फार्मेसी के बारे में",
    aboutFallback:
      "हम अपने क्षेत्र के ग्राहकों को सही दवा जानकारी, भरोसेमंद संपर्क माध्यम और नियमित रूप से अपडेट स्टॉक विवरण प्रदान करने के लिए प्रतिबद्ध हैं।",
    hours: "खुलने का समय",
    closed: "बंद",
    noHours: "समय की जानकारी के लिए फार्मेसी से संपर्क करें।",
    ownerTitle: "संचालक परिचय",
    ownerRole: "फार्मेसी संचालक",
    galleryTitle: "हमारी दुकान की झलक",
    gallerySubtitle: "स्वच्छ व्यवस्था, व्यवस्थित काउंटर और विश्वसनीय सेवा।",
    licenceTitle: "ड्रग लाइसेंस विवरण",
    pharmacistTitle: "पंजीकृत फार्मासिस्ट",
    hospitalDetailsTitle: "अस्पताल फार्मेसी विवरण",
    department: "विभाग",
    registration: "अस्पताल पंजीकरण",
    licenceNo: "लाइसेंस संख्या",
    licenceType: "प्रकार",
    holder: "धारक का नाम",
    authority: "जारीकर्ता प्राधिकरण",
    regNo: "पंजीकरण संख्या",
    council: "फार्मेसी काउंसिल",
    contactTitle: "हमसे संपर्क करें",
    contactSubtitle: "कॉल करें, WhatsApp पर संदेश भेजें, या सीधे काउंटर पर पधारें।",
    phoneLabel: "फ़ोन नंबर",
    whatsappLabel: "WhatsApp",
    emailLabel: "ईमेल",
    addressLabel: "पता",
    openMaps: "Google Maps पर देखें",
    faqTitle: "अक्सर पूछे जाने वाले प्रश्न",
  },
  catalogue: {
    title: "प्रकाशित दवा सूची",
    subtitle: "नवीनतम प्रकाशित स्टॉक से दवाइयाँ खोजें।",
    searchPlaceholder: "दवा का नाम, ब्रांड या साल्ट खोजें...",
    allCategories: "सभी श्रेणियाँ",
    lastUpdated: "अंतिम अपडेट",
    notPublishedYet: "दवा सूची अभी प्रकाशित नहीं हुई है।",
    staleNotice: "कृपया आने से पहले काउंटर पर लाइव उपलब्धता की पुष्टि कर लें।",
    disclaimer:
      "प्रदर्शित स्टॉक अंतिम प्रकाशित अपडेट पर आधारित है और लाइव काउंटर उपलब्धता की गारंटी नहीं देता।",
    noResults: "कोई दवा नहीं मिली।",
    inStock: "उपलब्ध",
    lowStock: "कम स्टॉक",
    outOfStock: "स्टॉक समाप्त",
    onRequest: "अनुरोध पर",
    prev: "पिछला",
    next: "अगला",
    pageOf: "का",
    medicine: "दवा का नाम",
    strength: "क्षमता",
    category: "श्रेणी",
    price: "MRP",
    status: "उपलब्धता",
    manufacturer: "निर्माता",
    generic: "जेनेरिक",
    brand: "ब्रांड",
    ptr: "PTR (अस्पताल)",
    ptc: "PTC (मरीज़)",
  },
  days: {
    Monday: "सोमवार",
    Tuesday: "मंगलवार",
    Wednesday: "बुधवार",
    Thursday: "गुरुवार",
    Friday: "शुक्रवार",
    Saturday: "शनिवार",
    Sunday: "रविवार",
    Mon: "सोम",
    Tue: "मंगल",
    Wed: "बुध",
    Thu: "गुरु",
    Fri: "शुक्र",
    Sat: "शनि",
    Sun: "रवि",
  },
  verification: {
    not_submitted: "प्रस्तुत नहीं",
    pending_review: "समीक्षाधीन",
    verified: "प्लेटफ़ॉर्म पर समीक्षित",
    rejected: "अस्वीकृत",
    expired: "समाप्त",
    reverification_required: "पुनः सत्यापन आवश्यक",
  },
  footer: {
    poweredBy: "संचालित:",
    rightsReserved: "सर्वाधिकार सुरक्षित।",
    disclaimerTitle: "महत्वपूर्ण सूचना",
    disclaimerBody:
      "यह वेबसाइट केवल फार्मेसी के संपर्क विवरण, प्रकाशित लाइसेंस जानकारी और समय-समय पर अपडेट स्टॉक दिखाती है। यह चिकित्सीय परामर्श, खुराक सलाह या ऑनलाइन दवा ऑर्डर की सुविधा नहीं देती।",
  },
};

export function getSiteStrings(lang?: string | null): SiteStrings {
  return lang === "hi" ? HI_STRINGS : EN_STRINGS;
}
