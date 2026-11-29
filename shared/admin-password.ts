import { isValidStudentPassword, studentPasswordHint, studentPasswordPolicy } from './student-password.ts'

/** CAI usa la misma regla de 8–128 caracteres en ambos tipos de cuenta. */
export const adminPasswordPolicy = studentPasswordPolicy
export const adminPasswordHint = studentPasswordHint
export const isValidAdminPassword = isValidStudentPassword
