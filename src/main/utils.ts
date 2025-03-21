import { app } from 'electron/main'
import fs from 'node:fs'

const STATE_PATH = app.getPath('userData') + `/stateData.json`

async function writeState(stateData: unknown): Promise<void> {
  // TODO: why all to writeFile is a promise
  return new Promise((_, reject) => {
    fs.writeFile(STATE_PATH, JSON.stringify(stateData), (err) => {
      if (err) reject(err)
    })
  })
}

async function readState(): Promise<void> {
  return new Promise((resolve, reject) => {
    fs.readFile(STATE_PATH, { encoding: 'utf-8' }, (err, data) => {
      if (err) reject(err)
      else resolve(JSON.parse(data))
    })
  })
}

module.exports = {
  writeState,
  readState
}
