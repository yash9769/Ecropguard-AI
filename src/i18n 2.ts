import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  en: {
    translation: {
      // App
      app_name: "eCropGuard",
      tagline: "Your Digital Crop Doctor",
      loading: "Loading...",

      // Auth
      login: "Login",
      signup: "Sign Up",
      email: "Email Address",
      password: "Password",
      auth_error: "Authentication failed. Please check your credentials.",
      need_account: "Don't have an account? Sign Up",
      have_account: "Already have an account? Login",
      logout: "Log Out",

      // Home
      welcome: "Welcome, Farmer",
      select_crop: "Select your crop to scan",

      // Crops
      chickpea: "Chickpea (Harbara)",
      blackgram: "Blackgram (Udid)",
      scan_crop: "Scan Now",

      // Scan
      camera_prompt: "Take Photo of Leaf",
      gallery_prompt: "Upload from Gallery",
      web_camera_prompt: "Select Leaf Image",
      or: "OR",

      // Analysis
      analyze: "Analyzing your leaf...",

      // Result
      accuracy: "Confidence",
      treatment: "View Treatment",
      new_scan: "Scan Again",

      // Treatment
      organic: "Organic Remedies",
      chemical: "Chemical Treatment",
      prevention: "Prevention Tips",
      save_record: "Save to Records",
      record_saved: "✓ Record Saved",

      // Library
      library: "Disease Library",
      search_placeholder: "Search diseases...",
      high_risk: "🔴 High Risk",
      moderate_risk: "🟡 Moderate Risk",

      // History
      records: "My Scan Records",
      history_empty: "No scans yet. Start by scanning a leaf!",

      // Settings / Profile
      profile: "My Profile",
      your_email: "Email",

      // Navigation
      home: "Home",

      // Diseases
      healthy: "Healthy",
      fusarium_wilt: "Fusarium Wilt",
      root_rot: "Root Rot",
      ascochyta_blight: "Ascochyta Blight",
      botrytis_mold: "Botrytis Mold",
      leaf_blight: "Leaf Blight",
      powdery_mildew: "Powdery Mildew",
      rust: "Rust",
      yellow_mosaic: "Yellow Mosaic",

      // Errors
      scan_error: "Scan failed. Please try again.",
      inference_error: "Could not analyze the image. Please take a clearer photo.",
    }
  },
  mr: {
    translation: {
      // App
      app_name: "ई-क्रॉपगार्ड",
      tagline: "तुमचा डिजिटल पीक डॉक्टर",
      loading: "लोड होत आहे...",

      // Auth
      login: "लॉग इन करा",
      signup: "नोंदणी करा",
      email: "ईमेल पत्ता",
      password: "पासवर्ड",
      auth_error: "लॉगिन अयशस्वी. कृपया पुन्हा प्रयत्न करा.",
      need_account: "खाते नाही? नोंदणी करा",
      have_account: "खाते आहे? लॉग इन करा",
      logout: "बाहेर पडा",

      // Home
      welcome: "नमस्कार, शेतकरी दादा",
      select_crop: "तपासण्यासाठी पीक निवडा",

      // Crops
      chickpea: "हरभरा",
      blackgram: "उडीद",
      scan_crop: "आत्ता तपासा",

      // Scan
      camera_prompt: "पानाचा फोटो काढा",
      gallery_prompt: "गॅलरीतून अपलोड करा",
      web_camera_prompt: "पानाची प्रतिमा निवडा",
      or: "किंवा",

      // Analysis
      analyze: "पानाची तपासणी होत आहे...",

      // Result
      accuracy: "अचूकता",
      treatment: "उपाय पहा",
      new_scan: "पुन्हा तपासा",

      // Treatment
      organic: "सेंद्रिय उपाय",
      chemical: "रासायनिक उपचार",
      prevention: "प्रतिबंधात्मक उपाय",
      save_record: "रेकॉर्डमध्ये जतन करा",
      record_saved: "✓ जतन केले",

      // Library
      library: "रोग माहिती",
      search_placeholder: "रोग शोधा...",
      high_risk: "🔴 उच्च धोका",
      moderate_risk: "🟡 मध्यम धोका",

      // History
      records: "माझ्या तपासण्या",
      history_empty: "अद्याप कोणत्याही तपासण्या नाहीत. पान तपासणी सुरू करा!",

      // Settings / Profile
      profile: "माझे प्रोफाइल",
      your_email: "ईमेल",

      // Navigation
      home: "मुख्य पान",

      // Diseases
      healthy: "निरोगी",
      fusarium_wilt: "मर रोग",
      root_rot: "मूळ कुजणे",
      ascochyta_blight: "करपा",
      botrytis_mold: "बुरशी",
      leaf_blight: "पानांवरील करपा",
      powdery_mildew: "भुरी",
      rust: "तांबेरा",
      yellow_mosaic: "पिवळा मोझॅक",

      // Errors
      scan_error: "तपासणी अयशस्वी. पुन्हा प्रयत्न करा.",
      inference_error: "प्रतिमा विश्लेषण करता आले नाही. कृपया स्पष्ट फोटो काढा.",
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    }
  });

export default i18n;
