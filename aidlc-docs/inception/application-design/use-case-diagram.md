# ユースケース図

## アクター

| アクター | 説明 |
|---------|------|
| **おはぎの家族** | アプリを使用する家族メンバー（単一ロール・認証なし） |

---

## ユースケース図

```mermaid
flowchart LR
    Actor(["👤 おはぎの家族"])

    subgraph System["🐾 おはぎ成長記録アプリ"]
        subgraph VIEW["📋 閲覧系"]
            UC01(["ホーム画面を見る"])
            UC04(["体重グラフを見る"])
            UC05(["タイムラインを見る"])
            UC06(["写真一覧を見る"])
        end

        subgraph RECORD["✏️ 記録系"]
            UC02(["体重を記録する"])
            UC03(["写真を添付する"])
        end

        subgraph MANAGE["🗑️ 管理系"]
            UC07(["記録を編集する"])
            UC08(["記録を削除する"])
            UC09(["写真を削除する"])
        end

        subgraph PROFILE["⚙️ 設定系"]
            UC10(["プロファイルを編集する"])
        end
    end

    Actor --> UC01
    Actor --> UC02
    Actor --> UC04
    Actor --> UC05
    Actor --> UC06
    Actor --> UC07
    Actor --> UC08
    Actor --> UC10

    UC02 -.->|include| UC03
    UC08 -.->|include| UC09
    UC06 -.->|extend| UC09
    UC05 -.->|extend| UC07
    UC05 -.->|extend| UC08

    style Actor fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000
    style System fill:#BBDEFB,stroke:#1565C0,stroke-width:2px,color:#000
    style VIEW    fill:#E8F5E9,stroke:#388E3C,stroke-width:1px,color:#000
    style RECORD  fill:#FFF3E0,stroke:#E65100,stroke-width:1px,color:#000
    style MANAGE  fill:#FCE4EC,stroke:#C62828,stroke-width:1px,color:#000
    style PROFILE fill:#F3E5F5,stroke:#6A1B9A,stroke-width:1px,color:#000
```

---

## 関係の凡例

| 記号 | 意味 |
|------|------|
| `-->` （実線） | アクターがユースケースを実行する |
| `-.->|include|` （点線） | 元のユースケースが対象を必ず含む |
| `-.->|extend|` （点線） | 条件によって対象ユースケースへ拡張する |

---

## ユースケース記述

| UC | 名前 | 事前条件 | 事後条件 | 関係 |
|----|------|---------|---------|------|
| UC-01 | ホーム画面を見る | アプリが起動している | 最新体重・写真が表示される | — |
| UC-02 | 体重を記録する | ホーム/記録ボタンからアクセス | 記録が IndexedDB に保存される | include UC-03 |
| UC-03 | 写真を添付する | UC-02 実行中 | 写真が2MB以内に圧縮されて保存される | — |
| UC-04 | 体重グラフを見る | 記録が2件以上ある | 折れ線グラフが表示される | — |
| UC-05 | タイムラインを見る | 常に実行可能 | 記録一覧が表示される | extend UC-07, UC-08 |
| UC-06 | 写真一覧を見る | 常に実行可能 | 写真グリッドが表示される | extend UC-09 |
| UC-07 | 記録を編集する | 対象記録が存在する | 記録が更新される | — |
| UC-08 | 記録を削除する | 対象記録が存在する | 記録と写真が削除される | include UC-09 |
| UC-09 | 写真を削除する | 対象写真が存在する | 写真のみ削除（記録は残る） | — |
| UC-10 | プロファイルを編集する | 常に実行可能 | プロファイルが保存される | — |
