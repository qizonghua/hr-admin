import JSEncrypt from 'jsencrypt'
import { getPublicKey } from '@/api/auth'

let publicKey = ''

const isMock = process.env.VUE_APP_MOCK === 'true'

/**
 * 登录 / 重置密码前先拿到后端公钥，使用 RSA 加密敏感字段
 */
export async function ensurePublicKey(force = false) {
  if (isMock) return 'mock-public-key'
  if (publicKey && !force) return publicKey
  const data = await getPublicKey()
  publicKey = data.publicKey
  return publicKey
}

export async function encryptText(text) {
  if (isMock) return String(text)
  const key = await ensurePublicKey()
  const encryptor = new JSEncrypt()
  encryptor.setPublicKey(key)
  const encrypted = encryptor.encrypt(String(text))
  if (!encrypted) {
    throw new Error('密码加密失败，请刷新页面后重试')
  }
  return encrypted
}

export function clearPublicKey() {
  publicKey = ''
}
