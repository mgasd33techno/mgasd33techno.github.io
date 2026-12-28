/**
 * MGAS OFFICIAL — CENTRAL SITE CONFIGURATION
 * Edit verified agency details, placeholders, analytics, and form endpoints here.
 * Any value containing "[Placeholder" should be replaced with official verified info.
 */
window.MGAS_CONFIG = {
  brand: {
    shortName: "MGAS",
    fullName: "Muqmeen Group Alor Setar",
    tagline: "Protecting What Matters. Securing Your Tomorrow.",
    providerName: "Prudential BSN Takaful Berhad",
    groupName: "Muqmeen Group",
    country: "Malaysia",
    city: "Alor Setar, Kedah",
    domain: "https://mgasofficial.com"
  },

  contact: {
    // Verified from existing index.html & agents.json (Senior Agency Manager Norman Muhammad)
    phoneDisplay: "+60 16-432 1217",
    phoneHref: "tel:+60164321217",
    whatsappNumber: "60164321217",
    whatsappDefaultMessage:
      "Assalamualaikum / Hi MGAS, I would like to enquire about your Takaful solutions.",
    email: "mgaspru2017@gmail.com",
    // Editable placeholder — replace with exact verified office street address
    addressLine1: "[Insert Street Address / Unit No.]",
    addressLine2: "[Insert Postal Code] Alor Setar, Kedah, Malaysia",
    addressIsPlaceholder: true,
    // Editable placeholder — replace with exact Google Maps pin URL once address is confirmed
    googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Alor+Setar+Kedah+Malaysia",
    officeHours: "Sunday – Thursday: 9:00 AM – 5:30 PM (By appointment on weekends & public holidays)"
  },

  /**
   * Careers & Recruitment — Admin Contact Person
   * Update these placeholders with the dedicated MGAS Admin contact details.
   */
  careers: {
    hiringOpen: true,
    adminName: "[Insert Admin Name]",
    adminRole: "Agency Admin · Recruitment & Onboarding",
    adminIsPlaceholder: true,
    adminPhoneDisplay: "+60 16-432 1217",
    adminPhoneHref: "tel:+60164321217",
    adminWhatsappNumber: "60164321217",
    adminEmail: "mgaspru2017@gmail.com",
    adminWhatsappMessage:
      "Assalamualaikum / Hi MGAS Admin, I am interested in applying for the Takaful Advisor position."
  },

  socials: {
    instagram: "https://instagram.com/muqmeengroupalorsetar",
    tiktok: "https://www.tiktok.com/@mgas.official",
    // Editable placeholder — update with exact official MGAS Facebook page URL
    facebook: "https://facebook.com/",
    facebookIsPlaceholder: true
  },

  /**
   * Agency enquiry form handling.
   * Option 1: Paste a Formspree / Web3Forms / Netlify Forms endpoint URL into `endpoint`.
   * Option 2: Leave empty — the form validates securely and prepares a pre-filled WhatsApp / email handoff.
   */
  enquiryForm: {
    endpoint: "",
    telegramFallbackUrl: ""
  },

  /**
   * Optional analytics. Leave blank until ready.
   * Example: "G-XXXXXXXXXX"
   */
  analytics: {
    ga4MeasurementId: ""
  },

  /**
   * Editable language architecture (English primary, Bahasa Malaysia prepared).
   */
  i18n: {
    defaultLang: "en",
    availableLangs: ["en", "bm"],
    bmEnabled: true
  }
};
