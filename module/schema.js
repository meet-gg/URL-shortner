import { integer, pgTable, varchar,uuid, timestamp,text } from "drizzle-orm/pg-core";

export const usersTable = pgTable("users", {
  id: uuid().primaryKey().defaultRandom(),
  firstname: varchar({ length: 255 }).notNull(),
  lastname: varchar({ length: 255 }),

  password : text().notNull(),  
  salt : text().notNull(),

  email : varchar({length:255}).notNull().unique(),

  createdAt : timestamp('created_at').defaultNow().notNull(),
  updatedAt : timestamp('updated_at').$onUpdate(()=> new Date())
});

export const urlsTable = pgTable("urls",{
    id : uuid().primaryKey().defaultRandom(),
    targetUrl : text().notNull(),
    code : varchar({length:155}).notNull().unique(),
    userId : uuid().references(()=>usersTable.id),
      createdAt : timestamp('created_at').defaultNow().notNull(),
  updatedAt : timestamp('updated_at').$onUpdate(()=> new Date())
})
