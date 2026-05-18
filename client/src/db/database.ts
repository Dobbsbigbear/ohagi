import Dexie, { type Table } from 'dexie'
import type { GrowthRecord, Photo, Profile } from '../types'

export class OhagiDatabase extends Dexie {
  records!: Table<GrowthRecord, number>
  photos!: Table<Photo, number>
  profile!: Table<Profile, number>

  constructor() {
    super('OhagiDB')
    this.version(1).stores({
      records: '++id, date, createdAt',
      photos: '++id, recordId',
      profile: 'id',
    })
  }
}

export const db = new OhagiDatabase()
