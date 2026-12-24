import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

const release = JSON.parse(readFileSync('src/release.json','utf8'))
test('the advertised Windows release matches the public artifact',()=>{
  const zip = readFileSync('public/downloads/'+release.file)
  assert.equal(zip.readUInt32LE(0), 0x04034b50)
  // Check the archive directory, since arbitrary byte strings can occur in compressed data.
  const end = zip.lastIndexOf(Buffer.from('504b0506','hex'))
  assert.ok(end > 0)
  let cursor = zip.readUInt32LE(end+16)
  const files = []
  for(let i=0; i<zip.readUInt16LE(end+10); i++){
    assert.equal(zip.readUInt32LE(cursor),0x02014b50)
    const size = zip.readUInt16LE(cursor+28)
    files.push(zip.toString('utf8',cursor+46,cursor+46+size))
    cursor += 46+size+zip.readUInt16LE(cursor+30)+zip.readUInt16LE(cursor+32)
  }
  for(const file of ['HowToHunt.exe','UnityPlayer.dll','HowToHunt_Data/globalgamemanagers','ThirdPartyNotices.txt']) {
    assert.ok(files.includes(file),file)
  }
  for (const file of files) assert.doesNotMatch(file,/DontShipItWithYourGame|\.log$|\.pdb$|\.token$|\.\.|^\/|:/i)
  assert.equal(zip.length,release.bytes)
  assert.equal(createHash('sha256').update(zip).digest('hex'),release.sha256)
  assert.equal(readFileSync('public/downloads/SHA256SUMS','utf8').trim(), release.sha256 + '  ' + release.file)
})
test('the proposed gateway is private and matches the public origin',()=>{
  const app=JSON.parse(readFileSync('homelab/how-to-hunt-web.json','utf8'))
  assert.equal(app.routeEnabled,false)
  assert.equal(app.deploymentEnabled,false)
  assert.ok(readFileSync('docker-compose.ingress.yml','utf8').includes(app.upstream.alias))
  assert.ok(readFileSync('src/routes/__root.tsx','utf8').includes('https://'+app.hostname+'/'))
})
