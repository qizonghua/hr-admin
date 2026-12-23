const crypto = require('crypto')
const fs = require('fs')
const path = require('path')
const config = require('../config')

const PRIVATE_KEY_PATH = path.join(config.keyDir, 'rsa_private.pem')
const PUBLIC_KEY_PATH = path.join(config.keyDir, 'rsa_public.pem')

let privateKey = ''
let publicKey = ''

/**
 * 首次启动时生成 RSA 密钥对并落盘，之后复用
 */
function initRsaKeys() {
  if (fs.existsSync(PRIVATE_KEY_PATH) && fs.existsSync(PUBLIC_KEY_PATH)) {
    privateKey = fs.readFileSync(PRIVATE_KEY_PATH, 'utf8')
    publicKey = fs.readFileSync(PUBLIC_KEY_PATH, 'utf8')
  } else {
    const pair = crypto.generateKeyPairSync('rsa', {
      modulusLength: 2048,
      publicKeyEncoding: { type: 'spki', format: 'pem' },
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
    })
    fs.mkdirSync(config.keyDir, { recursive: true })
    fs.writeFileSync(PRIVATE_KEY_PATH, pair.privateKey)
    fs.writeFileSync(PUBLIC_KEY_PATH, pair.publicKey)
    privateKey = pair.privateKey
    publicKey = pair.publicKey
    console.log('[rsa] 已生成新的 RSA 密钥对')
  }
  return { privateKey, publicKey }
}

function getPublicKey() {
  return publicKey
}

/**
 * 解密前端 JSEncrypt（PKCS#1 v1.5）加密后的密码
 */
function decrypt(encryptedBase64) {
  if (!encryptedBase64) return ''
  const buffer = Buffer.from(encryptedBase64, 'base64')
  return crypto.privateDecrypt(
    {
      key: privateKey,
      padding: crypto.constants.RSA_PKCS1_PADDING
    },
    buffer
  ).toString('utf8')
}

module.exports = { initRsaKeys, getPublicKey, decrypt }
