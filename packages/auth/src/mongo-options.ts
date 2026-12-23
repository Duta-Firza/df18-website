/**
 * MongoDB transactions need a replica set (Atlas, or the local Docker replica set). A standalone
 * mongod (e.g. the production VM) rejects them, so set MONGODB_TRANSACTIONS=false there; Better Auth
 * then runs its multi-step writes without a transaction.
 */
export const mongoTransactionsEnabled = (env: NodeJS.ProcessEnv = process.env) =>
  (env.MONGODB_TRANSACTIONS ?? '').trim().toLowerCase() !== 'false'
