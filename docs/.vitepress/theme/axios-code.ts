export type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
export interface Request {
  method: Method
  url: string
  body: string
  token: boolean
  seconds: number
}

export const hasBody = (method: Method) => method === 'POST' || method === 'PUT' || method === 'PATCH'

/** Gives back what is wrong with the form, or an empty string. */
export function problem({ method, url, body }: Request): string {
  try {
    if (!/^https?:$/.test(new URL(url).protocol)) return 'Adres http:// ya da https:// ile başlamalı.'
  } catch {
    return 'Adres http:// ya da https:// ile başlamalı.'
  }
  if (hasBody(method)) {
    try {
      JSON.parse(body)
    } catch {
      return 'Gönderilecek veri geçerli bir JSON değil. Anahtarlar da çift tırnak ister.'
    }
  }
  return ''
}

const quote = (text: string) => `'${text.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`

/** JSON as a JavaScript literal, without quotes around simple keys. */
const literal = (body: string) => JSON.stringify(JSON.parse(body), null, 2).replace(/^(\s*)"([A-Za-z_$][\w$]*)":/gm, '$1$2:')

const indent = (text: string) => text.replace(/\n/g, '\n  ')

export function axiosCode(r: Request): string {
  const config = [`  timeout: ${r.seconds * 1000},`]
  if (r.token) config.push('  headers: { Authorization: `Bearer ${token}` },')
  const args = [quote(r.url)]
  if (hasBody(r.method)) args.push(literal(r.body))
  args.push(`{\n${config.join('\n')}\n}`)
  return [
    "import axios from 'axios';",
    '',
    'try {',
    indent(`  const cevap = await axios.${r.method.toLowerCase()}(${args.join(', ')});`),
    '  console.log(cevap.data);',
    '} catch (hata) {',
    '  console.log(hata.response?.status ?? hata.code, hata.message);',
    '}',
  ].join('\n')
}

export function fetchCode(r: Request): string {
  const headers: string[] = []
  if (hasBody(r.method)) headers.push("'Content-Type': 'application/json'")
  if (r.token) headers.push('Authorization: `Bearer ${token}`')
  const options = [`  signal: AbortSignal.timeout(${r.seconds * 1000}),`]
  if (r.method !== 'GET') options.unshift(`  method: '${r.method}',`)
  if (headers.length) options.push(`  headers: { ${headers.join(', ')} },`)
  if (hasBody(r.method)) options.push(`  body: JSON.stringify(${indent(literal(r.body))}),`)
  return [
    'try {',
    indent(`  const cevap = await fetch(${quote(r.url)}, {\n${options.join('\n')}\n});`),
    '  if (!cevap.ok) throw new Error(`Sunucu ${cevap.status} döndü`);',
    '  console.log(await cevap.json());',
    '} catch (hata) {',
    '  console.log(hata.name, hata.message);',
    '}',
  ].join('\n')
}
