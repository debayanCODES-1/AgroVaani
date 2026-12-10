import { MongoClient } from 'mongodb'
import { randomUUID } from 'node:crypto'
import { getPrisma } from '@agrosaathi/db'
import { createSupabaseDb, getSupabaseServerClient } from '@/backend/supabase'

const runtimeStore = globalThis
let mongoClient = runtimeStore.__agrovaniMongoClient || null
let mongoDb = runtimeStore.__agrovaniMongoDb || null
let memoryDb = runtimeStore.__agrovaniMemoryDb || null
let supabaseDb = runtimeStore.__agrovaniSupabaseDb || null
let postgresDb = runtimeStore.__agrovaniPostgresDb || null

function isEqual(left, right) {
  if (left instanceof Date) left = left.toISOString()
  if (right instanceof Date) right = right.toISOString()
  return left === right
}

function matchesDocument(document, query = {}) {
  return Object.entries(query).every(([key, value]) => {
    if (value === undefined) return true
    const actual = document[key]
    if (value && typeof value === 'object' && !Array.isArray(value) && Array.isArray(value.$in)) {
      return value.$in.some((candidate) => isEqual(actual, candidate))
    }
    if (value && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Date)) {
      return matchesDocument(actual || {}, value)
    }
    if (value === null && actual === undefined) return true
    return isEqual(actual, value)
  })
}

function createPostgresDb(prisma) {
  return {
    collection(name) {
      async function rows() {
        const records = await prisma.appRecord.findMany({ where: { collection: name } })
        return records.map((record) => record.data)
      }

      return {
        async countDocuments(query = {}) {
          return (await rows()).filter((row) => matchesDocument(row, query)).length
        },
        async insertMany(items) {
          const records = items.map((item) => {
            const data = { ...item, id: String(item.id ?? randomUUID()) }
            return { collection: name, id: data.id, data }
          })
          const result = await prisma.appRecord.createMany({ data: records })
          return { insertedCount: result.count }
        },
        async insertOne(item) {
          const data = { ...item, id: String(item.id ?? randomUUID()) }
          await prisma.appRecord.create({ data: { collection: name, id: data.id, data } })
          return { insertedId: data.id }
        },
        async updateOne(query, update) {
          const current = (await rows()).find((row) => matchesDocument(row, query))
          if (!current) return { matchedCount: 0, modifiedCount: 0 }
          const data = { ...current, ...(update.$set || update) }
          const modified = JSON.stringify(data) !== JSON.stringify(current)
          await prisma.appRecord.update({
            where: { collection_id: { collection: name, id: String(current.id) } },
            data: { data },
          })
          return { matchedCount: 1, modifiedCount: modified ? 1 : 0 }
        },
        find(query = {}) {
          let sortSpec = null
          let limitValue = null
          return {
            sort(spec) { sortSpec = spec; return this },
            limit(value) { limitValue = value; return this },
            async toArray() {
              let result = (await rows()).filter((row) => matchesDocument(row, query))
              if (sortSpec) {
                result.sort((left, right) => {
                  for (const [key, direction] of Object.entries(sortSpec)) {
                    if (isEqual(left[key], right[key])) continue
                    const delta = left[key] > right[key] ? 1 : -1
                    return direction === -1 ? -delta : delta
                  }
                  return 0
                })
              }
              return limitValue === null ? result : result.slice(0, limitValue)
            },
          }
        },
        async findOne(query = {}) {
          return (await rows()).find((row) => matchesDocument(row, query)) || null
        },
      }
    },
  }
}

function createMemoryCollection(initialRows = []) {
  const rows = [...initialRows]
  const makeQueryMatcher = (query = {}) => (row) => Object.entries(query).every(([key, value]) => {
    if (value === undefined) return true
    if (value && typeof value === 'object' && Array.isArray(value.$in)) return value.$in.includes(row[key])
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      return Object.entries(value).every(([nestedKey, nestedValue]) => row[key]?.[nestedKey] === nestedValue)
    }
    if (value === null && row[key] === undefined) return true
    return row[key] === value
  })

  return {
    async countDocuments() { return rows.length },
    async insertMany(items) { rows.push(...items); return { insertedCount: items.length } },
    async insertOne(item) { rows.push(item); return { insertedId: item.id || rows.length } },
    async updateOne(query, update) {
      const row = rows.find(makeQueryMatcher(query))
      if (!row) return { matchedCount: 0, modifiedCount: 0 }
      Object.assign(row, update.$set || update)
      return { matchedCount: 1, modifiedCount: 1 }
    },
    find(query = {}) {
      const filtered = rows.filter(makeQueryMatcher(query))
      let sortSpec = null
      let limitValue = null
      return {
        sort(spec) { sortSpec = spec; return this },
        limit(value) { limitValue = value; return this },
        async toArray() {
          let result = [...filtered]
          if (sortSpec) {
            result.sort((left, right) => {
              for (const [key, direction] of Object.entries(sortSpec)) {
                if (left[key] === right[key]) continue
                const delta = left[key] > right[key] ? 1 : -1
                return direction === -1 ? -delta : delta
              }
              return 0
            })
          }
          return limitValue === null ? result : result.slice(0, limitValue)
        },
      }
    },
    async findOne(query = {}) { return rows.find(makeQueryMatcher(query)) || null },
  }
}

function createMemoryDb() {
  const collections = {}
  return {
    collection(name) {
      if (!collections[name]) collections[name] = createMemoryCollection()
      return collections[name]
    },
  }
}

async function connectToMongo() {
  if (memoryDb) return memoryDb
  if (!process.env.MONGO_URL || !process.env.DB_NAME) {
    memoryDb = createMemoryDb()
    runtimeStore.__agrovaniMemoryDb = memoryDb
    return memoryDb
  }

  try {
    if (!mongoClient) {
      mongoClient = new MongoClient(process.env.MONGO_URL, { serverSelectionTimeoutMS: 3000, connectTimeoutMS: 3000 })
      await mongoClient.connect()
      mongoDb = mongoClient.db(process.env.DB_NAME)
    }
    if (mongoDb) return mongoDb
    throw new Error('MongoDB connection did not return a database')
  } catch (error) {
    console.warn('MongoDB unavailable, falling back to in-memory store:', error.message)
    mongoClient = null
    memoryDb = createMemoryDb()
    runtimeStore.__agrovaniMongoClient = null
    runtimeStore.__agrovaniMemoryDb = memoryDb
    return memoryDb
  }
}

export function connectToDatabase() {
  if (postgresDb) return postgresDb
  if (process.env.DATABASE_URL) {
    const prisma = getPrisma()
    return prisma.$connect().then(() => {
      postgresDb = createPostgresDb(prisma)
      runtimeStore.__agrovaniPostgresDb = postgresDb
      return postgresDb
    })
  }
  if (supabaseDb) return supabaseDb
  const supabase = getSupabaseServerClient()
  if (supabase) {
    supabaseDb = createSupabaseDb(supabase)
    runtimeStore.__agrovaniSupabaseDb = supabaseDb
    return supabaseDb
  }
  return connectToMongo()
}

export function getDatabaseMode() {
  if (postgresDb || process.env.DATABASE_URL) return 'postgres'
  const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  if (supabaseDb || (supabaseUrl && (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE))) return 'supabase'
  if (mongoDb || (process.env.MONGO_URL && process.env.DB_NAME)) return 'mongodb'
  return 'memory_prototype'
}