import { describe, it, expect } from 'vitest'
import { normalizeApiError } from './normalizeApiError'
import { AxiosError, type AxiosResponse } from 'axios'

describe('normalizeApiError', () => {
  it('normalizes an Axios error with a response body', () => {
    const response = {
      data: { message: 'Product not found', code: 'NOT_FOUND' },
      status: 404,
    } as AxiosResponse

    const error = new AxiosError(
      'Request failed',
      'ERR_BAD_REQUEST',
      undefined,
      undefined,
      response,
    )

    const result = normalizeApiError(error)
    expect(result).toEqual({
      status: 404,
      message: 'Product not found',
      code: 'NOT_FOUND',
    })
  })

  it('falls back to the Axios message when response body has no message', () => {
    const response = { data: {}, status: 500 } as AxiosResponse
    const error = new AxiosError(
      'Internal Server Error',
      'ERR_BAD_RESPONSE',
      undefined,
      undefined,
      response,
    )

    const result = normalizeApiError(error)
    expect(result).toEqual({
      status: 500,
      message: 'Internal Server Error',
      code: undefined,
    })
  })

  it('normalizes a generic Error', () => {
    const error = new Error('Network failure')

    const result = normalizeApiError(error)
    expect(result).toEqual({
      status: 0,
      message: 'Network failure',
    })
  })

  it('normalizes an unknown value', () => {
    const result = normalizeApiError('some string')
    expect(result).toEqual({
      status: 0,
      message: 'An unexpected error occurred',
    })
  })

  it('never exposes raw response body, stack traces, or internal details', () => {
    const response = {
      data: { message: 'ok' },
      status: 500,
      statusText: 'ERROR',
      headers: { 'x-secret': 'secret-value' },
    } as unknown as AxiosResponse

    const error = new AxiosError('msg', 'code', undefined, undefined, response)

    const result = normalizeApiError(error)
    expect(result).not.toHaveProperty('statusText')
    expect(result).not.toHaveProperty('headers')
    expect(result).not.toHaveProperty('stack')
    expect(result.message).toBe('ok')
  })

  it('returns serializable output only', () => {
    const error = new Error('test')
    const result = normalizeApiError(error)
    expect(JSON.parse(JSON.stringify(result))).toEqual(result)
  })

  it('extracts code_message from response body', () => {
    const response = {
      data: { message: 'Phone already exists', code_message: 'PHONE_ALREADY_EXISTS' },
      status: 409,
    } as AxiosResponse

    const error = new AxiosError(
      'Conflict',
      'ERR_BAD_REQUEST',
      undefined,
      undefined,
      response,
    )

    const result = normalizeApiError(error)
    expect(result.code_message).toBe('PHONE_ALREADY_EXISTS')
  })

  it('handles response with only code_message and no message', () => {
    const response = {
      data: { code_message: 'OTP_INVALID' },
      status: 400,
    } as AxiosResponse

    const error = new AxiosError(
      'Bad Request',
      'ERR_BAD_REQUEST',
      undefined,
      undefined,
      response,
    )

    const result = normalizeApiError(error)
    expect(result.message).toBe('Bad Request')
    expect(result.code_message).toBe('OTP_INVALID')
  })
})
