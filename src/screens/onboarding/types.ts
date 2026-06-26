export interface OnboardingData {
  gradeLevel: string | null;
  gpa: number;
  goalGpa: number;
  subjects: string[];
  learningStyle: string | null;
  struggles: string[];
  mainGoal: string | null;
}

export const ONBOARDING_STORAGE_KEY = '@studymo_onboarding';

export const GPA_GRADES = ['high_school', 'undergrad'] as const;

export function requiresGpa(gradeLevel: string | null): boolean {
  return GPA_GRADES.includes(gradeLevel as (typeof GPA_GRADES)[number]);
}
