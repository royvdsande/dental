import { z } from 'zod'
export const subjects = ['anatomy', 'biology', 'restorative', 'endo', 'perio', 'ortho'] as const
export const education = ['student', 'hygiene', 'dentist', 'other'] as const
export const experience = ['beginner', 'intermediate', 'advanced'] as const
export const goals = ['basics', 'exam', 'skills'] as const
export const targets = [10, 15, 20, 30, 45, 60]
export const profileSchema = z.object({
  name: z.string().trim().min(1).max(60),
  education: z.enum(education),
  experience: z.enum(experience),
  goal: z.enum(goals),
  interests: z.array(z.enum(subjects)).min(1).max(6),
  minutes: z.number().refine((n) => targets.includes(n)),
  locale: z.enum(['en', 'nl']),
})
export const sessionSchema = z.object({
  subject: z.enum(subjects),
  minutes: z.number().int().min(1).max(480),
})
export type Profile = z.infer<typeof profileSchema>
export type Session = z.infer<typeof sessionSchema> & { id: string; created_at: string }
export function initial(locale: string, name = ''): Profile {
  return {
    locale: locale === 'nl' ? 'nl' : 'en',
    name,
    education: 'student',
    experience: 'beginner',
    goal: 'basics',
    interests: ['anatomy'],
    minutes: 15,
  }
}
