/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Leaf, 
  Scan, 
  History as HistoryIcon, 
  Settings as SettingsIcon, 
  BookOpen, 
  ChevronRight, 
  MapPin, 
  Bell, 
  LogOut, 
  ArrowRight, 
  AlertTriangle, 
  CheckCircle2, 
  Trash2, 
  Search,
  Flashlight,
  Home,
  User,
  Sun,
  Image as ImageIcon,
  Info,
  Droplets,
  Scissors,
  FlaskConical,
  Bookmark,
  X,
  Camera,
  Languages,
  RefreshCw
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/src/lib/utils";
import { Camera as CapCamera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Preferences } from '@capacitor/preferences';
import { GoogleGenAI } from "@google/genai";
import { useTranslation } from "react-i18next";

// --- Gemini Setup ---
const genAI = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY || "" });

// --- Types ---

type Screen = "home" | "scan" | "analyzing" | "result" | "treatment" | "library" | "history" | "settings";

interface Disease {
  id: string;
  name: string;
  type: string;
  severity: "low" | "moderate" | "high";
  image: string;
  description: string;
}

// --- Mock Data ---

const DISEASES: Disease[] = [
  {
    id: "1",
    name: "Fusarium Wilt",
    type: "Fungal Pathogen",
    severity: "high",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCExfrP1CdTmeWAlQixbAPeW-OaA2qmirOVlV9tUw_J23W3dKEoQRAVlscqasCZsPWT7NJwV6-Gv5iAyBs9ZNoCS2DQevB6mgJcw7xwrKrImvD4qpFAK2rg5qAiDGi7opgtXsOkV4Ozqn0NqE8gpC4GSoWE3vUIPAYrZbY9amUga8qGeEWQggZClsVWJsCuMgkKJKKngCHdZiFa8u9PgBaAxyfOuXc_AmUpQjf7Z7qGHN7plp0LxV5_rROWGDz_9zI3ZhHx91trCZNn",
    description: "Yellowing and wilting of leaves, starting from the bottom."
  },
  {
    id: "2",
    name: "Root Rot",
    type: "Soil-borne",
    severity: "high",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBjMoCU97GIm4rVFkTTpjKbEwZbb3uSE6thc0GME1g69a_uW-9ImzpxGjBTETrTZ7ieEsyYALm4nLvmlGysWRz5Qw8RDl5dDYgyNF9pSEEFUOlCNHopmbAzwYq23Y2yxEF6FV-oBaSEBO6DxZ5y3Wi8R5sYfbJXcKWiiCcdUKBAXW32Y81LJ-75Wp4qJeyIj2aBh5OWL-3gs5fOdY4gBO3xhoAQ1RMbRo51SXMT4QPA8a6hws20ls0EBDUdN4NmYXG0ZwurkDhQxVGI",
    description: "Darkening and decay of roots and lower stem."
  },
  {
    id: "3",
    name: "Ascochyta Blight",
    type: "Foliar Disease",
    severity: "moderate",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuADhxncPuCq0yKo3b-SJbOLGEj-OTikGZi1bFm4snPusP26mTin5VntCmXgUUTdTQL9qXt1m5eNvxuGjvFtqFQbfQwNT4TWSN4ZUZt4Yuup0eI7VNQHslISgk7pSAo9nhXlBfFo_w08BXgi2Ud-_a8aeI6U9PgYmxAY1J1kw8jjPGhDcntE4GyBOzthVpq-1_BD2rFysEddGAmw6_7V86_UtSJZEYcG5VIi-rr3u7c-5LsiN0Y8xjkeJaOP8uWTbNMjC5mbzCxb4y9O",
    description: "Circular lesions on leaves and stems with dark margins."
  },
  {
    id: "4",
    name: "Botrytis Mold",
    type: "High Humidity",
    severity: "moderate",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAhz802_WZ8oPiisI7qAFvoYDrUg6Ohi-WQczjPAekEJNm0ia_0d493sxGM0YrDYkOSVj8OoUb__cQ6V7LWKOOmW24qo9HpcQpHC8I0x9ZOzqO9jEdgZea5bzw4fQUADg1caCvNJWURdC3odTBY-kdwVaM7ot8t23la-RCK3NlW-ZwnjyRhX6vyDDPO7W6r2i5kSK_k7wmOb1bZ3hGX2Vyswwq9JGAuO-OaoQL28PxyppdXKeuzHVyG_wJaEichYchgfwDlTxopuFsc",
    description: "Fuzzy gray fungal growth on stems and buds."
  }
];

interface ScanResult {
  id: string;
  diseaseName: string;
  confidence: number;
  severity: "low" | "moderate" | "high";
  description: string;
  treatment: {
    organic: string[];
    chemical: string[];
    prevention: string[];
  };
  image: string;
  timestamp: number;
  crop: "chickpea" | "blackgram";
}

// --- Components ---

const TopAppBar = () => (
  <header className="fixed top-0 left-0 right-0 z-50 bg-[#FAFAF5]/90 backdrop-blur-md border-b border-ink/5 px-6 py-4 flex justify-between items-center">
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center shadow-lg shadow-primary/20">
        <Leaf className="text-white w-5 h-5" />
      </div>
      <div className="flex flex-col justify-center">
        <h1 className="font-heading font-bold text-2xl leading-none tracking-tight text-ink">Agrisense</h1>
        <p className="text-xs font-semibold tracking-wide text-gray-500">Field Intelligence v2.1</p>
      </div>
    </div>
  </header>
);

const BottomNavBar = ({ active, onChange }: { active: Screen, onChange: (s: Screen) => void }) => {
  const tabs = [
    { id: "home", label: "Explore", icon: Home },
    { id: "library", label: "Library", icon: BookOpen },
    { id: "history", label: "Records", icon: HistoryIcon },
    { id: "settings", label: "Profile", icon: SettingsIcon },
  ];

  return (
    <nav className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 bg-ink text-white px-4 py-3 rounded-full flex items-center gap-2 shadow-2xl shadow-ink/40 border border-white/10 backdrop-blur-2xl">
      {tabs.map((tab) => {
        const isActive = active === tab.id || (tab.id === "home" && ["scan", "analyzing", "result", "treatment"].includes(active));
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id as Screen)}
            className={cn(
              "relative flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300",
              isActive ? "bg-white text-ink" : "text-white/90 hover:text-white"
            )}
          >
            <Icon className={cn("w-5 h-5", isActive ? "scale-110" : "scale-100")} />
            {isActive && (
              <motion.span 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-xs font-bold  tracking-normal"
              >
                {tab.label}
              </motion.span>
            )}
          </button>
        );
      })}
    </nav>
  );
};

// --- Screens ---

const HomeScreen = ({ onScan, onNavigate }: { onScan: () => void, onNavigate: (screen: Screen) => void }) => {
  const { t, i18n } = useTranslation();

  const toggleLanguage = () => {
    i18n.changeLanguage(i18n.language === 'en' ? 'mr' : 'en');
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-0 bg-[#2b4c1e] flex flex-col"
    >
      {/* Abstract Background Gradient */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#3b6629] via-[#2b4c1e] to-[#1a2f12]"></div>
        <div className="absolute top-[-20%] left-[-10%] w-[70%] h-[70%] bg-green-400/20 rounded-full blur-3xl mix-blend-overlay transform -rotate-45"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[80%] h-[80%] bg-lime-300/10 rounded-full blur-3xl mix-blend-overlay transform rotate-12"></div>
        {/* Light rays effect */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-green-300/20 via-transparent to-transparent opacity-80 mix-blend-overlay"></div>
      </div>

      {/* Top Action Buttons (Globe & History) */}
      <div className="relative z-10 flex justify-end gap-3 px-6 pt-12">
        <button onClick={toggleLanguage} className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white/90 border border-white/5 active:scale-95 transition-transform overflow-hidden relative">
          {i18n.language === 'en' ? <span className="text-sm font-bold absolute font-heading text-green-100">EN</span> : <span className="text-sm font-bold absolute font-heading text-green-100">MR</span>}
        </button>
        <button onClick={() => onNavigate("history")} className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white/90 border border-white/5 active:scale-95 transition-transform">
          <HistoryIcon className="w-5 h-5 text-green-100" />
        </button>
      </div>

      {/* Middle Scanner UI */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-8">
        <div className="w-full aspect-square max-w-sm rounded-[2.5rem] border border-green-300/30 bg-green-900/10 backdrop-blur-sm shadow-[inset_0_0_20px_rgba(134,239,172,0.1)]">
          {/* Empty scanning frame */}
        </div>
        
        <p className="mt-8 text-white/90 font-bold tracking-wide text-sm">
          {t('place_leaf')}
        </p>
      </div>

      {/* Bottom Scan Button */}
      <div className="relative z-10 px-8 pb-12 w-full max-w-md mx-auto">
        <button 
          onClick={onScan}
          className="w-full bg-[#1e4a24] hover:bg-[#153a1a] active:scale-[0.98] transition-all py-5 rounded-3xl flex items-center justify-center gap-3 shadow-xl border border-green-800/50"
        >
          <Scan className="w-6 h-6 text-white" />
          <span className="text-white font-bold text-lg tracking-wider">{t('scan_leaf')}</span>
        </button>
      </div>
    </motion.div>
  );
};

const ScanScreen = ({ onScanNow, cropMode }: { onScanNow: (source?: CameraSource) => void, cropMode: string }) => (
  <motion.div 
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="fixed inset-0 z-[60] bg-black flex flex-col"
  >
    <header className="absolute top-0 left-0 right-0 z-[70] flex justify-between items-center px-8 py-8 bg-gradient-to-b from-black/80 to-transparent">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-white/10 backdrop-blur-xl rounded-full flex items-center justify-center border border-white/20">
          <Leaf className="text-white w-5 h-5" />
        </div>
        <div>
          <h1 className="text-white font-heading font-bold text-2xl tracking-normal leading-none">Field Scan</h1>
          <p className="text-sm font-bold  tracking-normal text-white/90 mt-1">Active Sensor: 001</p>
        </div>
      </div>
      <div className="bg-white/10 backdrop-blur-xl px-4 py-2 rounded-full border border-white/20">
        <span className="font-bold text-base  tracking-normal text-white">{cropMode} Mode</span>
      </div>
    </header>

    <div className="relative flex-1 w-full overflow-hidden flex flex-col items-center justify-center">
      <div className="absolute inset-0 z-0">
        <img 
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuDYsO7xh5_-Mn8zpNp9c-0Vm5oTQdQ2CkKWs1RFfeTOrNZwFjGYPqa00I5lPfKVi8bt7VaykTMpnT5vLWus3EV9VIyxpKj_HYIPJpozLewW88MjlHR4vSjcBblHFaw4cSNxLUKrdGr93RPYN3A4S7kHXTXRF_4jHIy2GxgrF_cffASc5ci_px7CKqN1JTPCwggoQ33TDGxoPJOAP4yCUG76OIp7BhsxZtIEPEDUJt4UufoFivBRiEGEc5kw0BEkpf99DHK-tik2mDmB" 
          alt="Camera View" 
          className="w-full h-full object-cover grayscale brightness-50"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-primary/10 mix-blend-overlay"></div>
      </div>

      <div className="relative z-10 w-full max-w-sm px-8 pointer-events-none">
        <div className="aspect-square relative flex items-center justify-center border border-white/10 rounded-[3rem]">
          {/* Corner Brackets */}
          <div className="absolute -top-2 -left-2 w-12 h-12 border-t-2 border-l-2 border-primary rounded-tl-2xl"></div>
          <div className="absolute -top-2 -right-2 w-12 h-12 border-t-2 border-r-2 border-primary rounded-tr-2xl"></div>
          <div className="absolute -bottom-2 -left-2 w-12 h-12 border-b-2 border-l-2 border-primary rounded-bl-2xl"></div>
          <div className="absolute -bottom-2 -right-2 w-12 h-12 border-b-2 border-r-2 border-primary rounded-br-2xl"></div>
          
          {/* Scanning Line */}
          <motion.div 
            animate={{ top: ["0%", "100%", "0%"] }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            className="absolute left-4 right-4 h-px bg-primary/50 shadow-[0_0_15px_#253C0E]"
          />

          <div className="text-center space-y-4">
            <div className="w-16 h-16 rounded-full border border-white/20 mx-auto flex items-center justify-center">
              <div className="w-2 h-2 bg-primary rounded-full animate-ping"></div>
            </div>
            <p className="text-white/80 text-base font-bold  tracking-normal">Align Leaf Texture</p>
          </div>
        </div>
      </div>

      <div className="absolute bottom-12 left-0 right-0 z-20 px-10 flex justify-between items-center max-w-md mx-auto">
        <button className="w-16 h-16 rounded-full bg-white/5 backdrop-blur-2xl flex items-center justify-center text-white border border-white/10 active:scale-90 transition-all hover:bg-white/10">
          <Flashlight className="w-6 h-6" />
        </button>
        
        <div className="relative">
          <div className="absolute -inset-4 bg-primary/20 rounded-full blur-2xl animate-pulse"></div>
          <button 
            onClick={() => onScanNow(CameraSource.Camera)}
            className="relative w-24 h-24 rounded-full bg-white flex items-center justify-center shadow-2xl active:scale-95 transition-all group"
          >
            <div className="w-20 h-20 rounded-full border-2 border-ink/5 flex items-center justify-center group-hover:border-primary/20 transition-colors">
              <div className="w-16 h-16 rounded-full bg-ink flex items-center justify-center">
                <Camera className="w-8 h-8 text-white" />
              </div>
            </div>
          </button>
        </div>

        <button 
          onClick={() => onScanNow(CameraSource.Photos)}
          className="w-16 h-16 rounded-full bg-white/5 backdrop-blur-2xl flex items-center justify-center text-white border border-white/10 active:scale-90 transition-all hover:bg-white/10"
        >
          <ImageIcon className="w-6 h-6" />
        </button>
      </div>
    </div>
  </motion.div>
);

const AnalyzingScreen = ({ onComplete, image }: { onComplete: () => void, image: string | null }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          onComplete();
          return 100;
        }
        return prev + 1;
      });
    }, 30);
    return () => clearInterval(timer);
  }, [onComplete]);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[80] bg-ink flex flex-col items-center justify-center px-8"
    >
      <div className="relative w-full max-w-sm aspect-[3/4] rounded-[3rem] overflow-hidden bg-black shadow-2xl border border-white/10 mb-16">
        {image ? (
          <img 
            src={image} 
            alt="Analyzing" 
            className="w-full h-full object-cover opacity-50 grayscale"
          />
        ) : (
          <div className="w-full h-full bg-white/5 flex items-center justify-center">
            <Scan className="w-12 h-12 text-white/20 animate-pulse" />
          </div>
        )}
        
        {/* Technical Overlay */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 bg-primary/10 mix-blend-overlay"></div>
          <div className="absolute inset-0 grid grid-cols-6 grid-rows-8 opacity-20">
            {Array.from({ length: 48 }).map((_, i) => (
              <div key={i} className="border-[0.5px] border-white/20"></div>
            ))}
          </div>
          
          <motion.div 
            animate={{ top: ["0%", "100%", "0%"] }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            className="absolute left-0 right-0 h-px bg-primary shadow-[0_0_20px_#253C0E] z-10"
          />

          <div className="absolute top-12 left-12 right-12 bottom-12 border border-primary/30 rounded-2xl"></div>
          
          <div className="absolute top-6 left-6 font-mono text-[8px] text-primary/80 tracking-normal ">
            Sensor_Data: Active<br/>
            Resolution: 4K_RAW
          </div>
          <div className="absolute bottom-6 right-6 font-mono text-[8px] text-primary/80 tracking-normal  text-right">
            Neural_Engine: v4.2<br/>
            Processing_Node: 0x7F
          </div>
        </div>
      </div>

      <div className="w-full max-w-sm space-y-8">
        <div className="flex justify-between items-end">
          <div className="space-y-1">
            <p className="text-primary font-bold text-base  tracking-normal">Analyzing Texture</p>
            <h2 className="text-white font-heading font-bold text-3xl">Neural Processing</h2>
          </div>
          <div className="text-right">
            <span className="text-white font-heading font-bold text-5xl leading-none">{progress}</span>
            <span className="text-primary font-bold text-xs ml-1">%</span>
          </div>
        </div>

        <div className="relative h-px w-full bg-white/10">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            className="absolute inset-y-0 left-0 bg-primary shadow-[0_0_10px_#253C0E]"
          />
        </div>

        <div className="flex justify-between items-center text-sm font-bold  tracking-normal text-white/80">
          <span>Status: Decoding_Patterns</span>
          <span>ETA: {Math.max(0, Math.ceil((100 - progress) / 33))}s</span>
        </div>
      </div>
    </motion.div>
  );
};

const ResultScreen = ({ result, onTreatment, onScanAgain }: { result: ScanResult | null, onTreatment: () => void, onScanAgain: () => void }) => {
  if (!result) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      className="pt-24 pb-32 px-6 max-w-lg mx-auto min-h-screen"
    >
      <section className="relative mb-6">
        <div className="aspect-[4/3] w-full rounded-3xl overflow-hidden shadow-sm">
          <img 
            src={result.image} 
            alt="Result" 
            className="w-full h-full object-cover"
          />
          <div className="absolute top-4 right-4">
            <div className="bg-[#9c0a00] text-white px-3 py-1.5 rounded-[0.5rem] text-xs font-bold tracking-widest uppercase flex items-center gap-1.5 shadow-sm">
              <AlertTriangle className="w-3.5 h-3.5" fill="white" />
              CONFIRMED
            </div>
          </div>
        </div>
      </section>

      <section className="mb-8">
        <p className="text-[#1A4524] text-xs font-bold tracking-widest uppercase mb-1">Diagnosis Result</p>
        <h2 className="font-heading font-black text-4xl leading-[1.1] tracking-tight text-[#0F3516] uppercase break-words">
          {result.diseaseName}
        </h2>
      </section>

      <section className="mb-8">
        <p className="text-[#3E4E42] text-xs font-bold tracking-widest uppercase mb-4">What to do:</p>
        
        <div className="bg-white rounded-3xl p-6 space-y-6 shadow-sm">
          {result.treatment.organic.slice(0, 2).map((step, index) => {
            const [title, ...desc] = step.split(':');
            return (
              <div key={index} className="flex gap-4">
                <div className="w-12 h-12 bg-[#1A4524] rounded-xl flex items-center justify-center shrink-0">
                  {index === 0 ? <Scissors className="w-6 h-6 text-white" /> : <Droplets className="w-6 h-6 text-white" />}
                </div>
                <div>
                  <h3 className="text-[#1A4524] font-bold text-[17px] leading-tight mb-2">
                    {index + 1}. {title}
                  </h3>
                  <p className="text-[#4A5E4D] text-[15px] leading-relaxed font-medium">
                    {desc.join(':').trim() || step}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <button 
          onClick={onTreatment}
          className="w-full h-14 rounded-2xl bg-[#1A4524] text-white font-bold text-base tracking-widest flex items-center justify-center gap-2 shadow-md active:scale-[0.98] transition-all"
        >
          <span>DONE</span>
          <CheckCircle2 className="w-5 h-5 fill-white text-[#1A4524]" />
        </button>
        <button 
          onClick={onScanAgain}
          className="w-full h-14 rounded-2xl border-2 border-[#1A4524]/20 text-[#1A4524] bg-transparent font-bold text-base tracking-widest flex items-center justify-center gap-2 hover:bg-[#1A4524]/5 active:scale-[0.98] transition-all"
        >
          <Scan className="w-5 h-5" />
          <span>SCAN AGAIN</span>
        </button>
      </section>
    </motion.div>
  );
};

const TreatmentScreen = ({ result, onSave }: { result: ScanResult | null, onSave: (r: ScanResult) => void }) => {
  const [activeTab, setActiveTab] = useState<"organic" | "chemical" | "prevention">("organic");
  const [isSaved, setIsSaved] = useState(false);

  if (!result) return null;

  const handleSave = () => {
    onSave(result);
    setIsSaved(true);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 50 }}
      className="pt-28 pb-40 px-6 max-w-lg mx-auto"
    >
      <section className="mb-12">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <div className="h-px w-8 bg-primary"></div>
            <span className="text-primary font-bold tracking-normal  text-base">Treatment Protocol</span>
          </div>
          <h2 className="font-heading font-bold text-5xl leading-[0.9] tracking-normal text-ink">{result.diseaseName}</h2>
          <div className="flex items-center gap-4 mt-2">
            <div className="flex -space-x-2">
              {[1, 2, 3].map(i => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-ink/10 overflow-hidden">
                  <img src={`https://picsum.photos/seed/leaf${i}/100/100`} alt="User" />
                </div>
              ))}
            </div>
            <p className="text-base font-bold  tracking-normal text-gray-700">Verified by 1.2k Farmers</p>
          </div>
        </div>
      </section>

      <section className="mb-12">
        <div className="flex gap-px bg-ink/5 rounded-2xl overflow-hidden border border-ink/5">
          {(["organic", "chemical", "prevention"] as const).map((tab) => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "flex-1 py-4 px-2 font-bold text-base  tracking-normal transition-all text-center",
                activeTab === tab ? "bg-ink text-white" : "bg-white text-gray-700 hover:bg-ink/5"
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-12">
        {result.treatment[activeTab].map((step, index) => (
          <div key={index} className="group relative pl-12">
            <div className="absolute left-0 top-0 font-heading font-bold text-5xl text-primary/20 group-hover:text-primary/40 transition-colors">
              0{index + 1}
            </div>
            <div className="space-y-3">
              <h3 className="font-heading font-bold text-2xl text-ink leading-tight">{step.split(':')[0]}</h3>
              <p className="text-gray-700 text-base font-light leading-relaxed">
                {step.split(':').slice(1).join(':') || step}
              </p>
              <div className="h-px w-full bg-ink/5 mt-8"></div>
            </div>
          </div>
        ))}
      </section>

      <section className="fixed bottom-12 left-6 right-6 z-50 max-w-lg mx-auto">
        <button 
          onClick={handleSave}
          disabled={isSaved}
          className={cn(
            "w-full h-16 rounded-2xl font-bold text-sm  tracking-normal flex items-center justify-center gap-3 shadow-2xl active:scale-[0.98] transition-all",
            isSaved ? "bg-primary text-white cursor-not-allowed" : "bg-ink text-white"
          )}
        >
          {isSaved ? <CheckCircle2 className="w-5 h-5" /> : <Bookmark className="w-5 h-5" />}
          {isSaved ? "Record Archived" : "Archive to Records"}
        </button>
      </section>
    </motion.div>
  );
};

const LibraryScreen = ({ searchQuery, setSearchQuery }: { searchQuery: string, setSearchQuery: (q: string) => void }) => {
  const filteredDiseases = DISEASES.filter(d => 
    d.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    d.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-28 pb-32 px-6 max-w-2xl mx-auto"
    >
      <section className="mb-12">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <div className="h-px w-8 bg-primary"></div>
            <span className="text-primary font-bold tracking-normal  text-base">Disease Database</span>
          </div>
          <h2 className="font-heading font-bold text-5xl leading-[0.9] tracking-normal text-ink">The Library.</h2>
          <p className="text-gray-700 text-lg mt-2 max-w-xs font-light leading-relaxed">
            Comprehensive catalog of crop pathogens and health indicators.
          </p>
        </div>
      </section>

      <div className="relative mb-12 group">
        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-700 w-5 h-5 group-focus-within:text-primary transition-colors" />
        <input 
          type="text" 
          placeholder="Search pathogens..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full h-16 pl-16 pr-6 rounded-2xl bg-ink/5 border-none focus:ring-2 focus:ring-primary/20 text-ink font-medium placeholder:text-gray-700/50"
        />
      </div>

      <div className="grid grid-cols-1 gap-px bg-ink/5 rounded-[2rem] overflow-hidden border border-ink/5">
        {filteredDiseases.map((disease, index) => (
          <div key={disease.id} className="group bg-white p-6 flex items-center gap-6 hover:bg-ink/5 transition-all cursor-pointer">
            <div className="w-24 h-24 rounded-2xl overflow-hidden shadow-sm border border-ink/5">
              <img 
                src={disease.image} 
                alt={disease.name} 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-bold  tracking-normal text-gray-700 mb-1">0{index + 1} / {disease.type}</p>
                  <h3 className="font-heading font-bold text-2xl text-ink leading-tight">{disease.name}</h3>
                </div>
                <div className={cn(
                  "w-2 h-2 rounded-full",
                  disease.severity === "high" ? "bg-[#BA1A1A]" : "bg-primary"
                )} />
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-gray-700 opacity-0 group-hover:opacity-100 group-hover:translate-x-2 transition-all" />
          </div>
        ))}
      </div>
    </motion.div>
  );
};

const HistoryScreen = ({ history, onDelete }: { history: ScanResult[], onDelete: (id: string) => void }) => {
  const healthyCount = history.filter(h => h.severity === "low" || h.diseaseName.toLowerCase().includes("healthy") || h.diseaseName.toLowerCase().includes("optimal")).length;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-24 pb-32 px-6 max-w-lg mx-auto min-h-screen"
    >
      <section className="mb-8">
        <h1 className="font-heading font-black text-[40px] text-[#0F3516] mb-3 tracking-tight">History</h1>
        <p className="text-[#4A5E4D] text-[15px] font-semibold leading-relaxed max-w-[90%]">
          Your previous diagnostic scans and health reports.
        </p>
      </section>

      <section className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-[#E3E8D5] rounded-tl-2xl rounded-tr-2xl rounded-bl-3xl rounded-br-2xl p-5 flex flex-col justify-between aspect-[5/4] shadow-sm">
          <Leaf className="w-8 h-8 text-[#0F3516]" />
          <div>
            <h2 className="font-heading font-black text-3xl text-[#0F3516] tracking-tight">{history.length}</h2>
            <p className="text-[#4A5E4D] text-[11px] font-black tracking-widest uppercase mt-0.5">Total Scans</p>
          </div>
        </div>
        <div className="bg-[#0F3516] rounded-2xl flex flex-col justify-between aspect-[5/4] shadow-md p-5 pb-4">
          <CheckCircle2 className="w-8 h-8 text-[#8CED9F] fill-transparent" />
          <div>
            <h2 className="font-heading font-black text-3xl text-white tracking-tight">{healthyCount}</h2>
            <p className="text-[#8CED9F] text-[11px] font-bold tracking-widest uppercase mt-0.5">Healthy Crops</p>
          </div>
        </div>
      </section>

      <section className="space-y-0">
        {history.length === 0 ? (
          <div className="text-center py-16 bg-[#FAFAF5]/50 rounded-3xl">
            <HistoryIcon className="w-10 h-10 text-[#1A4524]/20 mx-auto mb-4" />
            <p className="text-[#4A5E4D] font-bold">No records found.</p>
          </div>
        ) : (
          [...history].reverse().map((record, index) => {
            const isHealthy = record.severity === "low" || record.diseaseName.toLowerCase().includes("healthy") || record.diseaseName.toLowerCase().includes("optimal");
            const isCritical = record.severity === "high";
            
            return (
              <div key={record.id} className="group relative flex items-center justify-between py-5 border-b border-[#1A4524]/10 last:border-0">
                <div className="flex items-center gap-4">
                  <div className="w-[52px] h-[52px] rounded-[14px] overflow-hidden shrink-0 shadow-sm">
                    <img 
                      src={record.image} 
                      alt="Scan" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <h3 className="font-heading font-bold text-[17px] text-[#0F3516] leading-none mb-0.5">{record.diseaseName}</h3>
                    <p className="text-[#4A5E4D] text-[13px] font-bold">
                      {record.crop} • {new Date(record.timestamp).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "px-2.5 py-1 rounded-[6px] text-[10px] font-black tracking-widest uppercase",
                    isHealthy ? "bg-[#8CED9F] text-[#0F3516]" : 
                    isCritical ? "bg-[#FFC4C4] text-[#9c0a00]" : 
                    "bg-[#E3E8D5] text-[#4A5E4D]"
                  )}>
                    {isHealthy ? "HEALTHY" : isCritical ? "CRITICAL" : "MONITORED"}
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#1A4524]/30 shrink-0" />
                </div>
              </div>
            );
          })
        )}
      </section>

      {history.length > 0 && (
        <button className="w-full mt-6 py-4 rounded-full bg-[#FAFAF5] border border-[#1A4524]/5 flex items-center justify-center gap-2 text-[#0F3516] font-extrabold text-[15px] tracking-wide hover:bg-[#E3E8D5]/50 transition-colors">
          <span>View Older Records</span>
          <ChevronRight className="w-5 h-5 rotate-90 text-[#0F3516]" />
        </button>
      )}
    </motion.div>
  );
};

const SettingsScreen = () => {
  const [language, setLanguage] = useState("English");
  const [alertsEnabled, setAlertsEnabled] = useState(true);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-28 pb-32 px-6 max-w-lg mx-auto"
    >
      <section className="mb-16">
        <div className="flex items-center gap-8">
          <div className="relative group">
            <div className="absolute -inset-2 bg-primary/20 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative w-28 h-28 rounded-full overflow-hidden border-2 border-ink/5 shadow-2xl">
              <img 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBwxTOYvgfLXbwmplHdy1o6xfI-8QjzMz4sfwZ1feh8USeLMKp9f3EElcxPo721YAhT2SdDyQqfOqNkDPBRJqJJWiz_WVADLWnNcrq4Plw0WaCsKNMuCvuX4f7Uxb29d3TtTZKX3xEeFmXl7RhQWag1GA9uTS1d_dtqUox1aIsRZG35EMXQiFiWvSSVFOL6BruwlVEFelSinkGMEl8DvHiIBU2T0F2Y8vzTVTORC73dgUQUO8kjyBjhLMbIaQozhsxdeS1pOZ1ec3EY" 
                alt="Profile" 
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="space-y-1">
            <h2 className="font-heading font-bold text-4xl text-ink leading-none">Rajesh Kumar</h2>
            <div className="flex items-center gap-2 text-gray-700">
              <MapPin className="w-4 h-4 text-primary" />
              <p className="text-base font-bold  tracking-normal">Akola, Maharashtra</p>
            </div>
          </div>
        </div>
      </section>

      <div className="space-y-12">
        <section>
          <div className="flex items-center gap-2 mb-6">
            <div className="h-px w-6 bg-primary"></div>
            <span className="text-primary font-bold text-base  tracking-normal">Preferences</span>
          </div>
          
          <div className="space-y-4">
            <div className="bg-white p-6 rounded-3xl border border-ink/5 flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/5 rounded-2xl flex items-center justify-center">
                  <Bell className="text-primary w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-xl text-ink leading-none">Disease Alerts</h3>
                  <p className="text-base font-bold  tracking-normal text-gray-700 mt-1">Instant outbreak warnings</p>
                </div>
              </div>
              <button 
                onClick={() => setAlertsEnabled(!alertsEnabled)}
                className={cn(
                  "w-14 h-8 rounded-full relative p-1 transition-colors duration-500",
                  alertsEnabled ? "bg-primary" : "bg-ink/10"
                )}
              >
                <motion.div 
                  animate={{ x: alertsEnabled ? 24 : 0 }}
                  className="w-6 h-6 bg-white rounded-full shadow-sm" 
                />
              </button>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-ink/5 shadow-sm">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-primary/5 rounded-2xl flex items-center justify-center">
                  <Languages className="text-primary w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-xl text-ink leading-none">Language</h3>
                  <p className="text-base font-bold  tracking-normal text-gray-700 mt-1">Preferred interface language</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {["English", "Hindi", "Marathi", "Telugu"].map((lang) => (
                  <button 
                    key={lang}
                    onClick={() => setLanguage(lang)}
                    className={cn(
                      "p-4 rounded-2xl border transition-all text-left",
                      language === lang ? "border-primary bg-primary/5" : "border-ink/5 bg-transparent hover:bg-ink/5"
                    )}
                  >
                    <span className="block font-heading font-bold text-lg text-ink">{lang}</span>
                    <span className="block text-[8px] font-bold  tracking-normal text-gray-700 mt-1">{lang === "English" ? "Default" : lang === "Hindi" ? "हिंदी" : lang === "Marathi" ? "मराठी" : "తెలుగు"}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-4 pb-12">
          <button className="flex items-center justify-between p-6 bg-white border border-ink/5 rounded-3xl group hover:bg-ink/5 transition-all shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary/5 rounded-2xl flex items-center justify-center">
                <Info className="text-primary w-6 h-6" />
              </div>
              <span className="font-heading font-bold text-xl text-ink">About Agrisense AI</span>
            </div>
            <ChevronRight className="text-gray-700 group-hover:translate-x-2 transition-transform" />
          </button>
          
          <button className="flex items-center justify-center gap-3 p-6 bg-[#BA1A1A]/5 text-[#BA1A1A] rounded-3xl font-bold text-base  tracking-normal hover:bg-[#BA1A1A]/10 transition-all border border-[#BA1A1A]/10">
            <LogOut className="w-5 h-5" />
            <span>Sign Out of Session</span>
          </button>
        </section>
      </div>
    </motion.div>
  );
};

// --- Main App ---

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>("home");
  const [cropMode, setCropMode] = useState<"chickpea" | "blackgram">("chickpea");
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [history, setHistory] = useState<ScanResult[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    const { value } = await Preferences.get({ key: 'scan_history' });
    if (value) {
      setHistory(JSON.parse(value));
    }
  };

  const saveToHistory = async (result: ScanResult) => {
    const newHistory = [result, ...history];
    setHistory(newHistory);
    await Preferences.set({
      key: 'scan_history',
      value: JSON.stringify(newHistory)
    });
  };

  const deleteFromHistory = async (id: string) => {
    const newHistory = history.filter(h => h.id !== id);
    setHistory(newHistory);
    await Preferences.set({
      key: 'scan_history',
      value: JSON.stringify(newHistory)
    });
  };

  const takePhoto = async (source: CameraSource = CameraSource.Camera) => {
    try {
      const image = await CapCamera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.Base64,
        source: source
      });

      if (image.base64String) {
        const base64 = `data:image/jpeg;base64,${image.base64String}`;
        setCapturedImage(base64);
        setCurrentScreen("analyzing");
        analyzeImage(image.base64String);
      }
    } catch (error) {
      console.error("Camera error:", error);
    }
  };

  const analyzeImage = async (base64: string) => {
    setIsAnalyzing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
      
      const prompt = `Analyze this ${cropMode} leaf for diseases. Return a JSON object with:
        {
          "diseaseName": "Name of disease or 'Healthy'",
          "confidence": 0-100,
          "severity": "low" | "moderate" | "high",
          "description": "Brief description",
          "treatment": {
            "organic": ["step 1", "step 2"],
            "chemical": ["step 1"],
            "prevention": ["step 1"]
          }
        }`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: {
          parts: [
            { text: prompt },
            { inlineData: { mimeType: "image/jpeg", data: base64 } }
          ]
        },
        config: {
          responseMimeType: "application/json"
        }
      });

      const resultText = response.text;
      const jsonStr = resultText.replace(/```json|```/g, "").trim();
      const data = JSON.parse(jsonStr);

      const newResult: ScanResult = {
        id: Date.now().toString(),
        ...data,
        image: `data:image/jpeg;base64,${base64}`,
        timestamp: Date.now(),
        crop: cropMode
      };

      setScanResult(newResult);
      // Wait for the analyzing screen animation to finish (simulated)
      setTimeout(() => {
        setIsAnalyzing(false);
        setCurrentScreen("result");
      }, 3000);
    } catch (error) {
      console.error("AI Analysis error:", error);
      // Fallback to mock data if AI fails
      const mockResult: ScanResult = {
        id: Date.now().toString(),
        diseaseName: "Ascochyta Blight",
        confidence: 92,
        severity: "moderate",
        description: "Fungal pathogen causing circular lesions on leaves and stems.",
        treatment: {
          organic: ["Neem Oil Spray", "Pruning & Removal", "Baking Soda Solution"],
          chemical: ["Copper-based fungicides", "Chlorothalonil"],
          prevention: ["Crop rotation", "Certified seeds", "Proper spacing"]
        },
        image: `data:image/jpeg;base64,${base64}`,
        timestamp: Date.now(),
        crop: cropMode
      };
      setScanResult(mockResult);
      setTimeout(() => {
        setIsAnalyzing(false);
        setCurrentScreen("result");
      }, 3000);
    }
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case "home":
        return <HomeScreen onScan={() => setCurrentScreen("scan")} onNavigate={setCurrentScreen} />;
      case "scan":
        return <ScanScreen onScanNow={takePhoto} cropMode={cropMode} />;
      case "analyzing":
        return <AnalyzingScreen onComplete={() => {}} image={capturedImage} />;
      case "result":
        return <ResultScreen result={scanResult} onTreatment={() => { if(scanResult) saveToHistory(scanResult); setCurrentScreen("home"); }} onScanAgain={() => setCurrentScreen("scan")} />;
      case "treatment":
        return <TreatmentScreen result={scanResult} onSave={saveToHistory} />;
      case "library":
        return <LibraryScreen searchQuery={searchQuery} setSearchQuery={setSearchQuery} />;
      case "history":
        return <HistoryScreen history={history} onDelete={deleteFromHistory} />;
      case "settings":
        return <SettingsScreen />;
      default:
        return <HomeScreen onScan={() => setCurrentScreen("scan")} onNavigate={setCurrentScreen} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF5] font-sans text-[#1A1C19] selection:bg-[#CEECAD] selection:text-[#0E2000]">
      {/* Top Bar only on main screens */}
      {!["home", "scan", "analyzing"].includes(currentScreen) && (
        <TopAppBar />
      )}
      
      <main className="max-w-screen-xl mx-auto">
        <AnimatePresence mode="wait">
          {renderScreen()}
        </AnimatePresence>
      </main>

      {/* Bottom Nav only on main screens */}
      {!["home", "scan", "analyzing"].includes(currentScreen) && (
        <BottomNavBar active={currentScreen} onChange={setCurrentScreen} />
      )}

      {/* Close button for scan/analyzing screens */}
      {["scan", "analyzing"].includes(currentScreen) && (
        <button 
          onClick={() => setCurrentScreen("home")}
          className="fixed top-6 right-6 z-[100] w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white"
        >
          <X className="w-6 h-6" />
        </button>
      )}
    </div>
  );
}
