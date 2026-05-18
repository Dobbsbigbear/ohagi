# 実行計画 — おはぎ成長記録アプリ

## 詳細分析サマリー

### 変更インパクト評価

| 項目 | 有無 | 説明 |
|------|------|------|
| ユーザー向け変更 | あり | 全画面が新規UI（ホーム・記録・グラフ・タイムライン） |
| 構造変更 | あり | 新規アプリケーション（React SPA）の構築 |
| データモデル変更 | あり | IndexedDB スキーマ設計（Records・Photos・Profile） |
| API 変更 | N/A | 外部APIなし（フロントエンドのみ） |
| NFR 影響 | あり | 画像圧縮・入力バリデーション・PBT・セキュリティヘッダー |

### リスク評価

| 項目 | 評価 |
|------|------|
| **リスクレベル** | 低〜中 |
| **ロールバック難易度** | 容易（静的ファイル再配置のみ） |
| **テスト複雑度** | 中程度（PBT + Vitest） |
| **主なリスク** | IndexedDB スキーマ設計のミス・画像圧縮品質 |

---

## ワークフロー可視化

```mermaid
flowchart TD
    Start(["User Request"])

    subgraph INCEPTION["🔵 INCEPTION PHASE"]
        WD["Workspace Detection\n✅ COMPLETED"]
        RE["Reverse Engineering\n⏭ SKIP"]
        RA["Requirements Analysis\n✅ COMPLETED"]
        US["User Stories\n✅ COMPLETED"]
        WP["Workflow Planning\n✅ COMPLETED"]
        AD["Application Design\n▶ EXECUTE"]
        UG["Units Generation\n▶ EXECUTE"]
    end

    subgraph CONSTRUCTION["🟢 CONSTRUCTION PHASE"]
        FD["Functional Design\n▶ EXECUTE"]
        NFRA["NFR Requirements\n▶ EXECUTE"]
        NFRD["NFR Design\n▶ EXECUTE"]
        ID["Infrastructure Design\n⏭ SKIP"]
        CG["Code Generation\n▶ EXECUTE"]
        BT["Build and Test\n▶ EXECUTE"]
    end

    subgraph OPERATIONS["🟡 OPERATIONS PHASE"]
        OPS["Operations\n📋 PLACEHOLDER"]
    end

    Start --> WD --> RA --> US --> WP
    WP --> AD --> UG
    UG --> FD --> NFRA --> NFRD --> CG --> BT --> OPS --> End(["Complete"])
    RE -.->|SKIP| RA
    ID -.->|SKIP| CG

    style WD fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style RA fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style US fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style WP fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style CG fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style BT fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style AD fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray:5 5,color:#000
    style UG fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray:5 5,color:#000
    style FD fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray:5 5,color:#000
    style NFRA fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray:5 5,color:#000
    style NFRD fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray:5 5,color:#000
    style RE fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray:5 5,color:#000
    style ID fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray:5 5,color:#000
    style OPS fill:#FFF59D,stroke:#F57F17,stroke-width:2px,stroke-dasharray:5 5,color:#000
    style INCEPTION fill:#BBDEFB,stroke:#1565C0,stroke-width:3px,color:#000
    style CONSTRUCTION fill:#C8E6C9,stroke:#2E7D32,stroke-width:3px,color:#000
    style OPERATIONS fill:#FFF59D,stroke:#F57F17,stroke-width:3px,color:#000
    style Start fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000
    style End fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000
    linkStyle default stroke:#333,stroke-width:2px
```

**テキスト代替（図が表示されない場合）**
```
INCEPTION:  [完了] WD → RA → US → WP → [実行] AD → UG
INCEPTION:  [スキップ] RE
CONSTRUCTION: [実行] FD → NFR要件 → NFRデザイン → CG → BT
CONSTRUCTION: [スキップ] インフラ設計
OPERATIONS: [将来] OPS
```

---

## 実行ステージ一覧

### 🔵 INCEPTION PHASE

| ステージ | 判定 | 根拠 |
|---------|------|------|
| Workspace Detection | ✅ 完了 | — |
| Reverse Engineering | ⏭ スキップ | グリーンフィールドのため不要 |
| Requirements Analysis | ✅ 完了 | — |
| User Stories | ✅ 完了 | — |
| Workflow Planning | ✅ 完了（本ドキュメント） | — |
| **Application Design** | **▶ 実行** | 新規Reactコンポーネント群・IndexedDBサービス層の設計が必要 |
| **Units Generation** | **▶ 実行** | データ層・コアUI・可視化の3ユニットに分解して並行開発可能 |

### 🟢 CONSTRUCTION PHASE（ユニットごとに繰り返し）

| ステージ | 判定 | 根拠 |
|---------|------|------|
| **Functional Design** | **▶ 実行** | IndexedDBスキーマ定義・バリデーションルール・PBTプロパティの識別が必要 |
| **NFR Requirements** | **▶ 実行** | 画像圧縮・セキュリティ・PBTフレームワーク選定の文書化が必要 |
| **NFR Design** | **▶ 実行** | エラーハンドリングパターン・アクセシビリティ・グローバルエラーバウンダリの設計が必要 |
| Infrastructure Design | ⏭ スキップ | フロントエンドのみ。クラウドリソース・IaC不要 |
| **Code Generation** | **▶ 実行** | 常時実行 |
| **Build and Test** | **▶ 実行** | 常時実行 |

### 🟡 OPERATIONS PHASE

| ステージ | 判定 | 根拠 |
|---------|------|------|
| Operations | 📋 将来 | 現時点ではプレースホルダー |

---

## ユニット分割案（Units Generation で詳細化）

| ユニット | 概要 | 主要ストーリー |
|---------|------|--------------|
| **Unit 1: データ層** | IndexedDB スキーマ・Dexie.js CRUD・画像圧縮 | US-02, US-03, US-07, US-08, US-09, US-10 |
| **Unit 2: コアUI** | ホーム・ナビゲーション・プロファイル・記録フォーム | US-01, US-02, US-03, US-10 |
| **Unit 3: 可視化** | 体重グラフ・タイムライン・写真一覧 | US-04, US-05, US-06 |

---

## 成功基準

| 項目 | 内容 |
|------|------|
| **主目的** | ブラウザで動作するおはぎ成長記録アプリの完成 |
| **主要成果物** | React SPA（Vite）・IndexedDB永続化・Vitest + fast-check テスト |
| **品質ゲート** | セキュリティルール準拠（N/A除く）・PBT全ルール準拠・全ユーザーストーリーの受け入れ基準を満たす |
