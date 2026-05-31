export type MoodTile = {
  id: string;
  label: string;
  desc: string;
  genreIds: number[];
  accentColor: string;
  icon: string;
};

export const MOOD_TILES: MoodTile[] = [
  {
    id: "adrenalin",
    label: "Adrenalin",
    desc: "Hızlı, patlamalar, nefes kesen",
    genreIds: [28, 12],
    accentColor: "#FF6200",
    icon: "flame-outline",
  },
  {
    id: "melankoli",
    label: "Melankoli",
    desc: "Ağır, duygusal yıkım, derin",
    genreIds: [18, 10749],
    accentColor: "#3B82F6",
    icon: "rainy-outline",
  },
  {
    id: "gerilim",
    label: "Gerilim",
    desc: "Kasılma, beklenti, karanlık",
    genreIds: [53, 9648],
    accentColor: "#E53935",
    icon: "eye-outline",
  },
  {
    id: "absurt",
    label: "Absürt & Sinik",
    desc: "Ters köşe, sorgulayıcı, garip",
    genreIds: [9648, 35],
    accentColor: "#A855F7",
    icon: "skull-outline",
  },
  {
    id: "macera",
    label: "Macera",
    desc: "Keşif, yolculuk, epik",
    genreIds: [12, 14],
    accentColor: "#10B981",
    icon: "compass-outline",
  },
  {
    id: "romantik",
    label: "Romantik",
    desc: "Hafif, umut, duygusal sıcaklık",
    genreIds: [10749, 35],
    accentColor: "#EC4899",
    icon: "heart-outline",
  },
  {
    id: "suc",
    label: "Suç & Karanlık",
    desc: "Sokak, güç, ihanet",
    genreIds: [80, 53],
    accentColor: "#F59E0B",
    icon: "briefcase-outline",
  },
  {
    id: "bilimkurgu",
    label: "Bilim Kurgu",
    desc: "Distopya, uzay, teknoloji",
    genreIds: [878, 12],
    accentColor: "#06B6D4",
    icon: "planet-outline",
  },
  {
    id: "komedi",
    label: "Hafif & Komedi",
    desc: "Gülmek, eğlence, kafa boşaltmak",
    genreIds: [35, 10751],
    accentColor: "#84CC16",
    icon: "happy-outline",
  },
  {
    id: "karanlik",
    label: "İç Karartıcı",
    desc: "Yüzleşme, psikolojik, loş",
    genreIds: [18, 53],
    accentColor: "#64748B",
    icon: "cloudy-night-outline",
  },
];
