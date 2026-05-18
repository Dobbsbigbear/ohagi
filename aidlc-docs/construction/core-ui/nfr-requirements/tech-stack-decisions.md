# Tech Stack 決定事項 — Unit 2: コアUI

## 既存スタック（Unit 1 から継続）

| 技術 | バージョン | 用途 |
|-----|----------|------|
| React | ^18.3.1 | UI フレームワーク |
| TypeScript | ^5.4.5 | 型安全性 |
| Vite | ^5.3.1 | ビルドツール |
| React Router DOM | ^6.23.1 | SPA ルーティング |
| Zustand | ^4.5.2 | 状態管理 |
| Tailwind CSS | ^3.4.4 | スタイリング |
| Vitest | ^1.6.0 | テストランナー |
| fake-indexeddb | ^5.0.2 | テスト用 IndexedDB |
| fast-check | ^3.19.0 | Property-Based Testing |

---

## Unit 2 で追加するパッケージ

### lucide-react（アイコンライブラリ）
- **バージョン**: ^0.400.0 (最新安定版)
- **選定理由**: Tree-shaking 完全対応でバンドルサイズを最小化。React に最適化された SVG アイコン。Tailwind CSS との親和性が高い。
- **使用箇所**: BottomNav タブアイコン、EmptyState アイコン、Toast アイコン、×ボタン等
- **インポート方法**: 個別インポートで Tree-shaking 有効化

```typescript
import { Home, PlusCircle, BarChart2, List, Image } from 'lucide-react'
```

### @testing-library/react（コンポーネントテスト）
- **バージョン**: ^16.0.0 (React 18 対応)
- **選定理由**: ユーザーの実際の操作視点でコンポーネントをテスト。実装の詳細（内部 state 等）ではなく振る舞いをテストできる。
- **追加パッケージ**:
  - `@testing-library/react`: ^16.0.0 — render, screen, waitFor 等
  - `@testing-library/user-event`: ^14.5.0 — ユーザー操作のシミュレーション（クリック・入力等）
  - `@testing-library/jest-dom`: ^6.4.0 — `toBeInTheDocument()` 等のカスタムマッチャー

---

## ルーティング設計（React Router v6）

| パス | コンポーネント | ノート |
|-----|-------------|-------|
| `/` | HomePage | インデックスルート |
| `/record` | RecordFormPage | 新規モード（?id なし） |
| `/record?id=:id` | RecordFormPage | 編集モード（useSearchParams で取得） |
| `/profile` | ProfilePage | - |
| `/graph` | GraphPage | Unit 3 実装 |
| `/timeline` | TimelinePage | Unit 3 実装 |
| `/photos` | PhotoGalleryPage | Unit 3 実装 |

**レイアウトルート**: `AppLayout` を親ルート（`<Outlet />` 使用）

---

## Tailwind CSS 設定方針

- **ブレークポイント**: モバイルファーストでデフォルト（sm: 640px 以上にオーバーライド）
- **カラーパレット**: Tailwind デフォルト（拡張なし）
- **セーフエリア対応**: `tailwindcss-safe-area` プラグインまたは CSS 変数で `env(safe-area-inset-bottom)` を適用
- **アニメーション**: `animate-spin`（LoadingSpinner）, `animate-fade-in`（Toast）— デフォルト Tailwind のみ

---

## package.json 更新計画

```json
{
  "dependencies": {
    "lucide-react": "^0.400.0"
  },
  "devDependencies": {
    "@testing-library/react": "^16.0.0",
    "@testing-library/user-event": "^14.5.0",
    "@testing-library/jest-dom": "^6.4.0"
  }
}
```

---

## 決定しないもの（Unit 2 スコープ外）

| 技術 | 理由 |
|-----|------|
| Recharts | Unit 3（可視化）で追加 |
| 仮想スクロール | Unit 3（タイムライン・写真一覧）で検討 |
| PWA / Service Worker | 不要（ユーザー確認済み） |
| i18n | 日本語のみ（ユーザー確認済み） |
| Storybook | スコープ外 |
