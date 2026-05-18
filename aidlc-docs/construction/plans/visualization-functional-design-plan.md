# Functional Design Plan — Unit 3: 可視化

## ユニット情報
- **ユニット名**: 可視化 (visualization)
- **担当ストーリー**: US-04, US-05, US-06
- **依存**: Unit 1（データ層）完了済み / Unit 2（コアUI）完了済み

## 生成アーティファクト
| ファイル | 説明 |
|---------|------|
| `aidlc-docs/construction/visualization/functional-design/domain-entities.md` | コンポーネント階層・Props/State |
| `aidlc-docs/construction/visualization/functional-design/business-rules.md` | グラフ・タイムライン・ギャラリーのルール |
| `aidlc-docs/construction/visualization/functional-design/business-logic-model.md` | Journey 別ユーザーフロー |
| `aidlc-docs/construction/visualization/functional-design/frontend-components.md` | コンポーネント詳細設計 |

## 実行チェックリスト
- [x] **Step 1**: ユニットコンテキスト分析（完了）
- [x] **Step 2**: 質問収集・回答
- [ ] **Step 3**: `domain-entities.md` 生成
- [ ] **Step 4**: `business-rules.md` 生成
- [x] **Step 5**: `business-logic-model.md` 生成
- [x] **Step 6**: `frontend-components.md` 生成

## 確定した設計決定
- タイムライン: 「もっと読む」ボタン式ページネーション（50件/ページ）
- タイムラインサムネイル: 写真がある記録のみ表示
- PhotoGallery ソート: ID 降順（自動採番 ≈ createdAt 降順）
