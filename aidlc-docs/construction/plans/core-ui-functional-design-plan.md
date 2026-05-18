# Functional Design Plan — Unit 2: コアUI

## ユニット情報
- **ユニット名**: コアUI (core-ui)
- **担当ストーリー**: US-01, US-02, US-03, US-10
- **依存**: Unit 1 (データ層) — 完了済み

## 生成アーティファクト

| ファイル | 説明 |
|---|---|
| `aidlc-docs/construction/core-ui/functional-design/domain-entities.md` | コンポーネント階層・Props/State 定義 |
| `aidlc-docs/construction/core-ui/functional-design/business-rules.md` | フォームバリデーション・遷移ルール・UI制約 |
| `aidlc-docs/construction/core-ui/functional-design/business-logic-model.md` | ユーザーフロー・インタラクションシーケンス |
| `aidlc-docs/construction/core-ui/functional-design/frontend-components.md` | コンポーネント詳細設計・Props・ユーザーインタラクション |

## 実行チェックリスト

- [x] **Step 1**: ユニットコンテキスト分析（完了）
- [x] **Step 2**: 質問収集・回答
- [x] **Step 3**: `domain-entities.md` — コンポーネント階層・Props/State 定義
- [x] **Step 4**: `business-rules.md` — フォームルール・遷移ルール・制約
- [x] **Step 5**: `business-logic-model.md` — ユーザーフロー・シーケンス
- [x] **Step 6**: `frontend-components.md` — 全コンポーネント詳細設計

## 質問事項

### Q1: RecordFormPage の新規/編集モード判別
新規記録と既存記録の編集を同一コンポーネントで扱う方針だが、モード判別方法は？

### Q2: ホーム画面の「最新写真」取得方法
ホーム画面に表示する写真の取得対象は？

### Q3: 写真添付（PhotoPicker）のフォーム送信前状態管理
写真を選択しサムネイルが表示された後、フォーム送信前に個別削除できるか？

### Q4: RecordFormPage 保存後の遷移先
新規記録の保存完了後、どの画面へ遷移するか？
