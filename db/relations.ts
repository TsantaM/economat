import { defineRelations } from "drizzle-orm";

import * as schema from "./schema";

export const relations = defineRelations(schema, (r) => ({
  user: {
    sessions: r.many.session(),
    accounts: r.many.account(),
    preferences: r.one.userPreferences({
      from: r.user.id,
      to: r.userPreferences.userId,
    }),
    transactions: r.many.transactions(),
  },
  session: {
    user: r.one.user({
      from: r.session.userId,
      to: r.user.id,
    }),
  },
  account: {
    user: r.one.user({
      from: r.account.userId,
      to: r.user.id,
    }),
  },
  userPreferences: {
    user: r.one.user({
      from: r.userPreferences.userId,
      to: r.user.id,
    }),
  },
  transactions: {
    user: r.one.user({
      from: r.transactions.userId,
      to: r.user.id,
    }),
  },
}));
