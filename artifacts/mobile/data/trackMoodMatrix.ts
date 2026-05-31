export type TrackMood = {
  id: string;
  title: string;
  artist: string;
  moodLabel: string;
  moodDesc: string;
  genreIds: number[];
  accentColor: string;
  albumIcon: string;
};

export const TRACK_CATALOG: TrackMood[] = [
  {
    id: "adamlar-koca",
    title: "Koca Yaşlı Şişko Dünya",
    artist: "Adamlar",
    moodLabel: "Absürt & Sinik",
    moodDesc: "Sorgulayıcı, ters köşe bakış açısı",
    genreIds: [9648, 53],
    accentColor: "#A855F7",
    albumIcon: "skull-outline",
  },
  {
    id: "hayko-firtina",
    title: "Fırtınam",
    artist: "Hayko Cepkin",
    moodLabel: "Kaostan Çıkış",
    moodDesc: "Yoğun enerji, gerilim ve aksiyon",
    genreIds: [28, 53],
    accentColor: "#FF6200",
    albumIcon: "thunderstorm-outline",
  },
  {
    id: "morveotesi-cambaz",
    title: "Cambaz",
    artist: "Mor ve Ötesi",
    moodLabel: "Yüksek Protesto",
    moodDesc: "Distopik isyan, öfke ve tempo",
    genreIds: [28, 12],
    accentColor: "#EF4444",
    albumIcon: "flame-outline",
  },
  {
    id: "duman-dibine",
    title: "Dibine Kadar",
    artist: "Duman",
    moodLabel: "Ham & Sert",
    moodDesc: "Sokak enerjisi, suç ve hız",
    genreIds: [80, 28],
    accentColor: "#F59E0B",
    albumIcon: "car-outline",
  },
  {
    id: "sebnem-silbas",
    title: "Sil Baştan",
    artist: "Şebnem Ferah",
    moodLabel: "Ağır Melankoli",
    moodDesc: "Duygusal yıkım, derin dram",
    genreIds: [18, 10749],
    accentColor: "#3B82F6",
    albumIcon: "rainy-outline",
  },
  {
    id: "teoman-kupa",
    title: "Kupa Kızı ve Sinek Valesi",
    artist: "Teoman",
    moodLabel: "Melankolik Derinlik",
    moodDesc: "Yalnızlık, iç dünya, dram",
    genreIds: [18, 9648],
    accentColor: "#6366F1",
    albumIcon: "moon-outline",
  },
  {
    id: "sezen-gulumse",
    title: "Gülümse",
    artist: "Sezen Aksu",
    moodLabel: "Hafif & Sıcak",
    moodDesc: "Neşeli, umut dolu, romantik",
    genreIds: [10749, 35],
    accentColor: "#EC4899",
    albumIcon: "sunny-outline",
  },
  {
    id: "tarkan-simarik",
    title: "Şımarık",
    artist: "Tarkan",
    moodLabel: "Enerjik & Eğlenceli",
    moodDesc: "Canlı, macera dolu, hafif",
    genreIds: [35, 12],
    accentColor: "#14B8A6",
    albumIcon: "musical-notes-outline",
  },
  {
    id: "baris-manco-dönence",
    title: "Dönence",
    artist: "Barış Manço",
    moodLabel: "Epik & Efsanevi",
    moodDesc: "Mitolojik yolculuk, fantezi",
    genreIds: [12, 14],
    accentColor: "#10B981",
    albumIcon: "planet-outline",
  },
  {
    id: "manga-beni",
    title: "Beni Benimle Bırak",
    artist: "Manga",
    moodLabel: "Karanlık İç Dünya",
    moodDesc: "Psikolojik gerilim, yüzleşme",
    genreIds: [53, 18],
    accentColor: "#64748B",
    albumIcon: "cloudy-night-outline",
  },
];
