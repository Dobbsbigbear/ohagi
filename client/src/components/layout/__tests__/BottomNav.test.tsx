import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { BottomNav } from '../BottomNav'

const renderWithRouter = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <BottomNav />
    </MemoryRouter>,
  )

describe('BottomNav', () => {
  it('ホームタブが / でアクティブになる', () => {
    renderWithRouter('/')
    const homeLink = screen.getByTestId('nav-home')
    expect(homeLink).toHaveAttribute('aria-current', 'page')
  })

  it('記録タブが /record でアクティブになる', () => {
    renderWithRouter('/record')
    const recordLink = screen.getByTestId('nav-record')
    expect(recordLink).toHaveAttribute('aria-current', 'page')
  })

  it('/record?id=123 でも記録タブがアクティブになる', () => {
    renderWithRouter('/record?id=123')
    const recordLink = screen.getByTestId('nav-record')
    expect(recordLink).toHaveAttribute('aria-current', 'page')
  })

  it('グラフタブが /graph でアクティブになる', () => {
    renderWithRouter('/graph')
    const graphLink = screen.getByTestId('nav-graph')
    expect(graphLink).toHaveAttribute('aria-current', 'page')
  })

  it('タイムラインタブが /timeline でアクティブになる', () => {
    renderWithRouter('/timeline')
    const timelineLink = screen.getByTestId('nav-timeline')
    expect(timelineLink).toHaveAttribute('aria-current', 'page')
  })

  it('写真タブが /photos でアクティブになる', () => {
    renderWithRouter('/photos')
    const photosLink = screen.getByTestId('nav-photos')
    expect(photosLink).toHaveAttribute('aria-current', 'page')
  })

  it('5つのタブが表示される', () => {
    renderWithRouter('/')
    const nav = screen.getByRole('navigation', { name: 'メインナビゲーション' })
    const links = nav.querySelectorAll('a')
    expect(links).toHaveLength(5)
  })
})
