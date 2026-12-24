import { copyFileSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { resolve } from 'node:path'

const file = 'How-to-Hunt-Windows.zip'
const dest = 'public/downloads/' + file
const source = resolve(process.argv[2] || '../how-to-hunt/Builds/' + file)
const archive = readFileSync(source)
if (archive.readUInt32LE(0) !== 0x04034b50 || !archive.includes('HowToHunt.exe')) {
  throw new Error('Expected the playable Windows ZIP')
}
const sha256 = createHash('sha256').update(archive).digest('hex')
if (source !== resolve(dest)) copyFileSync(source, dest)
writeFileSync('public/downloads/SHA256SUMS', sha256 + '  ' + file + '\n')
writeFileSync('src/release.json', JSON.stringify({file, bytes: archive.length, sha256}, null, 2) + '\n')
