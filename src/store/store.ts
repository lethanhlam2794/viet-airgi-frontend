import { configureStore } from '@reduxjs/toolkit'
import { baseApi } from '@/queries/base-api'
import cartReducer from './cart/cart-slice'
import filterReducer from './filter/filter-slice'
import uiReducer from './ui/ui-slice'
import authReducer from './auth/auth-slice'
import { listenerMiddleware } from './listener'

export const makeStore = () =>
  configureStore({
    reducer: {
      cart: cartReducer,
      filter: filterReducer,
      ui: uiReducer,
      auth: authReducer,
      [baseApi.reducerPath]: baseApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(baseApi.middleware).prepend(listenerMiddleware.middleware),
  })

export type AppStore = ReturnType<typeof makeStore>
export type RootState = ReturnType<AppStore['getState']>
export type AppDispatch = AppStore['dispatch']
