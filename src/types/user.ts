export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  createdAt: string
}

export type UserRole = 'Admin' | 'Developer' | 'Guest'
