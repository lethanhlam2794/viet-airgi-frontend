import axios from 'axios'
import { publicEnv } from '@/config/env'

export const apiClient = axios.create({
  baseURL: publicEnv.NEXT_PUBLIC_API_URL,
  timeout: 30_000,
  withCredentials: false,
  headers: { 'content-type': 'application/json' },
})
