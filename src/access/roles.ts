import type { Access, FieldAccess, PayloadRequest } from 'payload'

export type Role = 'admin' | 'editor' | 'penulis'

type MaybeUser = { role?: Role | null } | null | undefined

export const hasRole = (user: MaybeUser, ...roles: Role[]) =>
  Boolean(user?.role && roles.includes(user.role))

export const isLoggedIn: Access = ({ req }) => Boolean(req.user)
export const isAdmin: Access = ({ req }) => hasRole(req.user, 'admin')
export const isEditorOrAdmin: Access = ({ req }) => hasRole(req.user, 'admin', 'editor')
export const isAdminField: FieldAccess = ({ req }) => hasRole(req.user, 'admin')

/** Publik hanya melihat dokumen terbit; pengguna CMS melihat semuanya. */
export const publishedOrLoggedIn: Access = ({ req }) => {
  if (req.user) return true
  return { _status: { equals: 'published' } }
}

/** Penulis hanya boleh mengubah artikel yang mencantumkan dirinya sebagai penulis. */
export const ownArticleOrEditor: Access = ({ req }) => {
  if (!req.user) return false
  if (hasRole(req.user, 'admin', 'editor')) return true
  return { authors: { contains: req.user.id } }
}

export const isEditorRequest = (req: PayloadRequest) => hasRole(req.user, 'admin', 'editor')
