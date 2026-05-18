# BottomNav 共通ナビゲーションシナリオ
# 全ページで共通の動作。新しいページを追加したときはここに Scenario を追加する。

@navigation @shared
Feature: BottomNav ナビゲーション
  BottomNav を使ってページ間をタップ操作で移動できる

  Background:
    Given アプリケーションが起動している

  @smoke
  Scenario Outline: タブをタップすると対応ページに遷移する
    When "<タブ名>" タブをタップする
    Then "<ページタイトル>" が表示される

    Examples:
      | タブ名       | ページタイトル |
      | グラフ       | 体重グラフ     |
      | タイムライン | タイムライン   |
      | 写真         | 写真一覧       |
