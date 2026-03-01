export interface AcademicInfo {
  grades: string;
  examGroup: string;
  awards: string;
  strengths: string;
}

export interface InterestInfo {
  hobbies: string;
  extracurriculars: string;
  favoriteSubjects: string;
  spareTime: string;
}

export interface PersonalityInfo {
  traits: string;
  careerValues: string[];
}

export interface PracticalInfo {
  finance: string;
  location: string;
  familyOrientation: string;
  health: string;
}

export interface StudentProfile {
  academic: AcademicInfo;
  interests: InterestInfo;
  personality: PersonalityInfo;
  practical: PracticalInfo;
}

export enum Step {
  INPUT = 1,
  ANALYSIS = 2,
  RESULTS = 3,
  ITERATION = 4,
}
