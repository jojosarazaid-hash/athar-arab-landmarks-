import type { CountryInfo } from '../types/monument.ts';

export const COUNTRIES: CountryInfo[] = [
  {
    id: 'egypt',
    name: 'مصر',
    order: 1,
    region: 'وادي النيل',
    tagline: 'من أهرامات الجيزة ومعابد الأقصر إلى قلاع القاهرة الإسلامية',
  },
  {
    id: 'jordan',
    name: 'الأردن',
    order: 2,
    region: 'بلاد الشام',
    tagline: 'من صخر البتراء الوردي وأعمدة جرش إلى قصور البادية وقلاع عجلون',
  },
  {
    id: 'saudi',
    name: 'السعودية',
    order: 3,
    region: 'الجزيرة العربية',
    tagline: 'من مدافن الحِجر بالعلا وعمارة الدرعية الطينية إلى رواشين جدة ونقوش حائل',
  },
  {
    id: 'syria',
    name: 'سوريا',
    order: 4,
    region: 'بلاد الشام',
    tagline: 'من أعمدة تدمر وقلعة حلب إلى الجامع الأموي وقلعة الحصن',
  },
  {
    id: 'lebanon',
    name: 'لبنان',
    order: 5,
    region: 'بلاد الشام',
    tagline: 'من معابد بعلبك العملاقة ومرفأ جبيل إلى ميدان صور وقلعة صيدا البحرية',
  },
  {
    id: 'tunisia',
    name: 'تونس',
    order: 6,
    region: 'المغرب العربي',
    tagline: 'من جامع القيروان الكبير إلى قرطاج ومدرج الجم ومدينة دقة',
  },
];
