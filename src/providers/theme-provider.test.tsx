import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ThemeProvider } from '@/providers/theme-provider'

describe('ThemeProvider', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('does not add .dark class to the document element', () => {
    const div = document.createElement('div')
    document.body.appendChild(div)

    render(
      <ThemeProvider>
        <span data-testid="child">Hello</span>
      </ThemeProvider>,
      { container: div },
    )

    const html = document.documentElement
    expect(html.classList.contains('dark')).toBe(false)
    expect(screen.getByTestId('child')).toBeInTheDocument()

    document.body.removeChild(div)
  })

  it('renders children inside the provider', () => {
    const div = document.createElement('div')
    document.body.appendChild(div)

    render(
      <ThemeProvider>
        <p>Content</p>
      </ThemeProvider>,
      { container: div },
    )

    expect(screen.getByText('Content')).toBeInTheDocument()
    document.body.removeChild(div)
  })

  it('stays light even when localStorage has dark theme saved', () => {
    localStorage.setItem('theme', 'dark')

    const div = document.createElement('div')
    document.body.appendChild(div)

    render(
      <ThemeProvider>
        <span data-testid="child">Hello</span>
      </ThemeProvider>,
      { container: div },
    )

    const html = document.documentElement
    expect(html.classList.contains('dark')).toBe(false)

    document.body.removeChild(div)
  })

  it('stays light even when localStorage has system theme saved', () => {
    localStorage.setItem('theme', 'system')

    const div = document.createElement('div')
    document.body.appendChild(div)

    render(
      <ThemeProvider>
        <span data-testid="child">Hello</span>
      </ThemeProvider>,
      { container: div },
    )

    const html = document.documentElement
    expect(html.classList.contains('dark')).toBe(false)

    document.body.removeChild(div)
  })
})
