import 'fake-indexeddb/auto'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { db } from '../../db/database'
import { RecordFormPage } from '../RecordFormPage'
import { useRecordStore } from '../../stores/useRecordStore'
import { RecordService } from '../../services/RecordService'

const renderPage = (path = '/record') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <RecordFormPage />
    </MemoryRouter>,
  )

beforeEach(async () => {
  await db.delete()
  await db.open()
  useRecordStore.setState({ records: [], isLoading: false, period: 'all' })
})

describe('RecordFormPage', () => {
  describe('新規モード', () => {
    it('体重が空のまま保存するとエラーが表示される', async () => {
      renderPage()
      await userEvent.click(screen.getByTestId('save-button'))
      expect(screen.getByTestId('weight-error')).toBeInTheDocument()
    })

    it('不正な体重値でエラーが表示される', async () => {
      renderPage()
      await userEvent.type(screen.getByTestId('weight-input'), '-1')
      await userEvent.click(screen.getByTestId('save-button'))
      expect(screen.getByTestId('weight-error')).toBeInTheDocument()
    })

    it('正常値を入力すると保存ボタンが有効', async () => {
      renderPage()
      await userEvent.type(screen.getByTestId('weight-input'), '3.45')
      expect(screen.getByTestId('save-button')).not.toBeDisabled()
    })

    it('体重入力後に onChange でエラーがクリアされる', async () => {
      renderPage()
      await userEvent.click(screen.getByTestId('save-button'))
      expect(screen.getByTestId('weight-error')).toBeInTheDocument()
      await userEvent.type(screen.getByTestId('weight-input'), '3')
      expect(screen.queryByTestId('weight-error')).toBeNull()
    })

    it('ページタイトルが「記録を追加」になる', () => {
      renderPage()
      expect(screen.getByText('記録を追加')).toBeInTheDocument()
    })
  })

  describe('編集モード', () => {
    it('ページタイトルが「記録を編集」になる', async () => {
      await RecordService.create({
        date: '2024-01-15',
        weightKg: 3.45,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
      renderPage('/record?id=1')
      await waitFor(() => expect(screen.getByText('記録を編集')).toBeInTheDocument())
    })
  })

  describe('キャンセルボタン', () => {
    it('キャンセルボタンが存在する', () => {
      renderPage()
      expect(screen.getByTestId('cancel-button')).toBeInTheDocument()
    })
  })

  describe('PhotoPicker 統合', () => {
    it('写真追加ボタンが表示される', () => {
      renderPage()
      expect(screen.getByTestId('photo-add-button')).toBeInTheDocument()
    })
  })
})
