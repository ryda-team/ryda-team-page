import {integer,primaryKey,sqliteTable,text} from 'drizzle-orm/sqlite-core'
export const entries=sqliteTable('catalog_entries',{
 kind:text('kind').notNull(),id:text('id').notNull(),revision:integer('revision').notNull(),payload:text('payload').notNull()
},t=>[primaryKey({columns:[t.kind,t.id]})])
export const admins=sqliteTable('catalog_admins',{email:text('email').primaryKey(),grantedBy:text('granted_by').notNull()})
export const accounts=sqliteTable('accounts',{username:text('username').primaryKey(),passwordHash:text('password_hash').notNull()})
export const sessions=sqliteTable('sessions',{tokenHash:text('token_hash').primaryKey(),username:text('username').notNull(),expires:integer('expires').notNull()})
export const authLimits=sqliteTable('auth_limits',{key:text('key').primaryKey(),window:integer('window').notNull(),attempts:integer('attempts').notNull()})
