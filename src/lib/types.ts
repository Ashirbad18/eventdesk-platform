export type LandingSectionType =
  | "about"
  | "schedule"
  | "speakers"
  | "sponsors"
  | "venue"
  | "faqs"
  | "contact";

export interface ScheduleItem {
  time: string;
  title: string;
  speaker: string;
  description: string;
}

export interface SpeakerItem {
  name: string;
  role: string;
  bio: string;
  photoUrl: string;
}

export interface SponsorItem {
  name: string;
  tier: string;
  logoUrl: string;
  website: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface LandingSection {
  id: string;
  type: LandingSectionType;
  title: string;
  enabled: boolean;
  data: {
    content?: string;
    items?: ScheduleItem[] | SpeakerItem[] | SponsorItem[] | FaqItem[];
    addressNote?: string;
    mapHint?: string;
    email?: string;
    phone?: string;
    note?: string;
  };
}

export type LandingTemplate = "editorial" | "split";
export type LandingFont = "sans" | "serif" | "mono";
export type SurfaceTint = "paper" | "white" | "slate";

export interface LandingConfig {
  template: LandingTemplate;
  accentColor: string;
  surfaceTint: SurfaceTint;
  fontStyle: LandingFont;
  headline: string;
  subheadline: string;
  highlights: string[];
  heroImageUrl: string;
  sections: LandingSection[];
}

export type FieldType =
  | "short_text"
  | "long_text"
  | "email"
  | "phone"
  | "number"
  | "dropdown"
  | "radio"
  | "checkbox"
  | "date"
  | "file";

export interface ValidationRules {
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
}

export interface FormFieldDTO {
  id?: string;
  label: string;
  fieldKey: string;
  fieldType: FieldType;
  required: boolean;
  placeholder: string;
  options: string[];
  validationRules: ValidationRules;
  sortOrder: number;
}

export interface TicketCategoryDTO {
  id?: string;
  name: string;
  description: string;
  quantity: number;
  sortOrder: number;
  registeredCount?: number;
  remaining?: number;
}
