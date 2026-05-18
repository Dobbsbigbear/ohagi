# NFR Requirements Plan — Unit 3: 可視化

## ユニット情報
- **ユニット名**: 可視化 (visualization)
- **担当ストーリー**: US-04, US-05, US-06
- **依存**: Unit 1（データ層）/ Unit 2（コアUI）完了済み

## 確認済み回答
| 質問 | 回答 |
|-----|------|
| PhotoGallery 仮想スクロール | 導入しない（シンプルに全件レンダリング） |
| WeightChart アクセシビリティ | 最小限対応（aria-label のみ） |
| テスト戦略（Recharts） | vi.mock でモック化してロジックのみテスト |

## 実行チェックリスト
- [x] **Step 1**: Functional Design 分析（完了）
- [x] **Step 2**: 質問収集・回答
- [x] **Step 3**: `nfr-requirements.md` 生成
- [x] **Step 4**: `tech-stack-decisions.md` 生成
