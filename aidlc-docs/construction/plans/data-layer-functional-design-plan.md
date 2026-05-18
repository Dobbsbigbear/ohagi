# Functional Design Plan — Unit 1: データ層

## 対象ユニット
- **ユニット名**: データ層 (Data Layer)
- **担当ストーリー**: US-02, US-03, US-07, US-08, US-09, US-10

## 設計アプローチ
Unit 1 はビジネスロジックの中核。IndexedDB スキーマ、サービス層、Zustand ストア、ユーティリティを設計する。
UIには依存しない技術非依存の設計（サービス・バリデーション・状態管理の純粋なビジネスロジック）。

---

## 実行ステップ

### Part 1: 計画（完了）
- [x] ユニットコンテキストの分析
- [x] 設計範囲の確定
- [x] ユーザー承認取得

### Part 2: 成果物生成

#### ステップ 1: ドメインエンティティ設計
- [x] `aidlc-docs/construction/data-layer/functional-design/domain-entities.md`
  - GrowthRecord エンティティ（フィールド・制約・ライフサイクル）
  - Photo エンティティ（フィールド・制約・バイナリデータ管理）
  - Profile エンティティ（フィールド・制約・シングルトン性）
  - エンティティ間のリレーション

#### ステップ 2: ビジネスルール設計
- [x] `aidlc-docs/construction/data-layer/functional-design/business-rules.md`
  - 体重バリデーションルール（範囲・精度・必須/任意）
  - 写真制約ルール（枚数上限・サイズ上限・形式）
  - プロファイルバリデーションルール
  - 削除連鎖ルール（記録削除→紐づき写真も削除）
  - IndexedDB スキーマバージョン管理ルール

#### ステップ 3: ビジネスロジックモデル設計
- [x] `aidlc-docs/construction/data-layer/functional-design/business-logic-model.md`
  - 体重記録フロー（バリデーション→保存→状態更新）
  - 写真添付フロー（選択→圧縮→保存→ObjectURL管理）
  - 記録編集フロー
  - 記録削除フロー（連鎖削除・ObjectURL revoke）
  - プロファイル管理フロー
  - 期間フィルタリングロジック

#### ステップ 4: フロントエンドコンポーネント設計（ストア・インターフェース）
- [x] `aidlc-docs/construction/data-layer/functional-design/frontend-components.md`
  - useRecordStore: 状態定義・アクション・副作用
  - useProfileStore: 状態定義・アクション・副作用
  - useUIStore: 状態定義・アクション（Toast・ConfirmDialog・PhotoModal制御）
  - imageCompressor: インターフェース・エラーハンドリング
  - validators: 関数シグネチャ・エラーメッセージ仕様
  - dateUtils: 関数シグネチャ・期間定義

---

## 品質チェック
- [ ] 全ビジネスルールが測定可能で検証可能
- [ ] エンティティ間リレーションが矛盾なく定義されている
- [ ] fast-check PBT 適用可能なプロパティが特定されている
- [ ] Security Baseline 適用箇所（入力サニタイズ・エラーメッセージ）が明示されている
