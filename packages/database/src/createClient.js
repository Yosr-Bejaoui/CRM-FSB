import { createMockClient } from './mockClient.js'
import { useMockData } from './config.js'

export function createDataClient({ PrismaClient, service, models }) {
  if (useMockData()) {
    console.log(`[${service}] Using in-memory mock data (USE_MOCK_DATA=true)`)
    return createMockClient({ service, models })
  }

  return new PrismaClient()
}
