import { randomUUID } from 'crypto'
import { getServiceFixtures } from './fixtures.js'

function cloneRecord(record) {
  return structuredClone(record)
}

function matchesWhere(record, where = {}) {
  if (where.OR?.length) {
    return where.OR.some((clause) => matchesWhere(record, clause))
  }

  return Object.entries(where).every(([key, value]) => {
    if (key === 'OR') return true
    if (value && typeof value === 'object' && 'contains' in value) {
      const field = String(record[key] ?? '').toLowerCase()
      return field.includes(String(value.contains).toLowerCase())
    }
    return record[key] === value
  })
}

function sortRecords(records, orderBy) {
  if (!orderBy) return records

  const [field, direction] = Object.entries(orderBy)[0]
  const sorted = [...records]
  sorted.sort((a, b) => {
    const left = a[field]
    const right = b[field]
    if (left instanceof Date && right instanceof Date) {
      return direction === 'desc' ? right - left : left - right
    }
    if (left < right) return direction === 'desc' ? 1 : -1
    if (left > right) return direction === 'desc' ? -1 : 1
    return 0
  })
  return sorted
}

function createModelDelegate(initialRecords = []) {
  const records = initialRecords.map(cloneRecord)

  return {
    findUnique({ where }) {
      const [[field, value]] = Object.entries(where)
      const record = records.find((item) => item[field] === value)
      return record ? cloneRecord(record) : null
    },

    findMany({ where = {}, skip = 0, take, orderBy } = {}) {
      let result = records.filter((record) => matchesWhere(record, where))
      result = sortRecords(result, orderBy)
      if (skip) result = result.slice(skip)
      if (typeof take === 'number') result = result.slice(0, take)
      return result.map(cloneRecord)
    },

    count({ where = {} } = {}) {
      return records.filter((record) => matchesWhere(record, where)).length
    },

    create({ data }) {
      const timestamp = new Date()
      const record = {
        id: data.id ?? randomUUID(),
        ...data,
        createdAt: data.createdAt ?? timestamp,
        updatedAt: data.updatedAt ?? timestamp,
      }
      records.push(record)
      return cloneRecord(record)
    },

    update({ where, data }) {
      const index = records.findIndex((record) => record.id === where.id)
      if (index === -1) {
        throw new Error(`Record not found for update on id ${where.id}`)
      }

      records[index] = {
        ...records[index],
        ...data,
        updatedAt: new Date(),
      }
      return cloneRecord(records[index])
    },

    delete({ where }) {
      const index = records.findIndex((record) => record.id === where.id)
      if (index === -1) {
        throw new Error(`Record not found for delete on id ${where.id}`)
      }
      const [removed] = records.splice(index, 1)
      return cloneRecord(removed)
    },
  }
}

export function createMockClient({ service, models }) {
  const fixtureData = getServiceFixtures(service)
  const client = {}

  for (const model of models) {
    client[model] = createModelDelegate(fixtureData[model] ?? [])
  }

  return client
}
