import api from '@/services/api'
const RESOURCE = '/{{endpoint}}/'
const {{Singular}}Service = {}

{{Singular}}Service.fetch = async ({ params = {}, config = {} } = {}) =>
{
    const response = await api.get(RESOURCE, { params, ...config })
    return response.data
}

{{Singular}}Service.getById = async ({ id, params = {}, config = {} } = {}) => 
{
    const response = await api.get(RESOURCE + id + '/', { params, ...config })
    return response.data
}

{{Singular}}Service.create = async ({ data, config = {} } = {}) =>
{
    const response = await api.post(RESOURCE, data, config)
    return response.data
}

{{Singular}}Service.update = async ({ id, data, config = {} } = {}) =>
{
    const response = await api.put(RESOURCE + id + '/', data, config)
    return response.data
}

{{Singular}}Service.delete = async ({ id, config = {} } = {}) =>
{
    const response = await api.delete(RESOURCE + id + '/', config)
    return response.data
}

export default {{Singular}}Service
