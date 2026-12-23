const escapeRegExp = (text = '') => String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const toRegExp = (keyword) => new RegExp(escapeRegExp(keyword), 'i')

const parsePagination = (query) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1)
  const pageSize = Math.min(Math.max(parseInt(query.pageSize, 10) || 10, 1), 100)
  return { page, pageSize, skip: (page - 1) * pageSize }
}

const omitEmpty = (data) => {
  const result = {}
  Object.keys(data).forEach((key) => {
    const value = data[key]
    if (value !== undefined && value !== '') result[key] = value
  })
  return result
}

module.exports = { escapeRegExp, toRegExp, parsePagination, omitEmpty }
