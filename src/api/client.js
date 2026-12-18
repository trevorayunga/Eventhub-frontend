import axios from 'axios'
import { auth } from '../firebase'

const client = axios.create({ baseURL: import.meta.env.VITE_API_URL })

client.interceptors.request.use(async (config) => {
  const user = auth.currentUser
  if (user) config.headers.Authorization = `Bearer ${await user.getIdToken()}`
  return config
})

export default client
