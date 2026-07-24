import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit'
import type { UserProfile, LoginPayload } from '@/services/auth/auth-types'
import { authService } from '@/services/auth/auth-service'
import {
  getAccessTokenCookie,
  getRefreshTokenCookie,
  setTokenCookies,
  clearTokenCookies,
} from '@/services/auth/access-token-cookie'

export interface AuthSliceState {
  user: UserProfile | null
  status: 'loading' | 'authenticated' | 'unauthenticated'
}

const initialState: AuthSliceState = {
  user: null,
  status: 'loading',
}

export const bootstrapSession = createAsyncThunk(
  'auth/bootstrapSession',
  async (_, { rejectWithValue }) => {
    const accessToken = getAccessTokenCookie()
    if (!accessToken) {
      return rejectWithValue('no_token')
    }

    const whoamiResult = await authService.whoami(accessToken)
    if (whoamiResult.kind === 'success') {
      return whoamiResult.data
    }

    if (whoamiResult.status === 401) {
      const refreshToken = getRefreshTokenCookie()
      if (!refreshToken) {
        clearTokenCookies()
        return rejectWithValue('unauthorized')
      }

      const refreshResult = await authService.refreshToken({ refresh_token: refreshToken })
      if (refreshResult.kind !== 'success') {
        clearTokenCookies()
        return rejectWithValue('refresh_failed')
      }

      setTokenCookies(refreshResult.data)

      const retryResult = await authService.whoami(refreshResult.data.access_token)
      if (retryResult.kind === 'success') {
        return retryResult.data
      }

      clearTokenCookies()
      return rejectWithValue('whoami_after_refresh_failed')
    }

    return rejectWithValue(whoamiResult.code_message || 'unknown')
  },
)

export const loginAndBootstrap = createAsyncThunk(
  'auth/loginAndBootstrap',
  async (payload: LoginPayload, { rejectWithValue }) => {
    const loginResult = await authService.login(payload)
    if (loginResult.kind !== 'success') {
      return rejectWithValue(loginResult)
    }

    setTokenCookies(loginResult.data)

    const whoamiResult = await authService.whoami(loginResult.data.access_token)
    if (whoamiResult.kind === 'success') {
      return whoamiResult.data
    }

    return rejectWithValue(whoamiResult)
  },
)

export const performLogout = createAsyncThunk(
  'auth/performLogout',
  async () => {
    const accessToken = getAccessTokenCookie()
    if (accessToken) {
      try {
        await authService.logout(accessToken)
      } catch {
        /* best-effort */
      }
    }
    clearTokenCookies()
  },
)

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<UserProfile | null>) {
      state.user = action.payload
      state.status = action.payload ? 'authenticated' : 'unauthenticated'
    },
    clearAuth(state) {
      state.user = null
      state.status = 'unauthenticated'
      clearTokenCookies()
    },
    setAuthLoading(state) {
      state.status = 'loading'
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(bootstrapSession.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(bootstrapSession.fulfilled, (state, action) => {
        state.user = action.payload
        state.status = 'authenticated'
      })
      .addCase(bootstrapSession.rejected, (state) => {
        state.user = null
        state.status = 'unauthenticated'
      })
      .addCase(loginAndBootstrap.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(loginAndBootstrap.fulfilled, (state, action) => {
        state.user = action.payload
        state.status = 'authenticated'
      })
      .addCase(loginAndBootstrap.rejected, (state) => {
        state.user = null
        state.status = 'unauthenticated'
      })
      .addCase(performLogout.fulfilled, (state) => {
        state.user = null
        state.status = 'unauthenticated'
      })
  },
})

export const { setUser, clearAuth, setAuthLoading } = authSlice.actions

export default authSlice.reducer
