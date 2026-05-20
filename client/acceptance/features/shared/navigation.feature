# BottomNav 共通ナビゲーションシナリオ
# 全ページで共通の動作。新しいページを追加したときはここに Scenario を追加する。
# US-11/US-12 仕様追加により、ロール別表示制御シナリオを追加。

@navigation @shared
Feature: BottomNav ナビゲーション
  BottomNav を使ってページ間をタップ操作で移動できる

  Background:
    Given アプリケーションが起動している

  # --- ページ遷移（閲覧可能ページ） ---

  @smoke
  Scenario Outline: タブをタップすると対応ページに遷移する
    When "<タブ名>" タブをタップする
    Then "<ページタイトル>" が表示される

    Examples:
      | タブ名       | ページタイトル |
      | グラフ       | 体重グラフ     |
      | タイムライン | タイムライン   |
      | 写真         | 写真一覧       |

  # --- ログイン状態による BottomNav 表示切り替え ---

  @smoke
  Scenario: 未ログイン時 BottomNav に「ログイン」リンクが表示される
    Given ユーザーはログインしていない
    When ユーザーがホーム画面に移動する
    Then BottomNav に "ログイン" リンクが表示される
    And BottomNav に "記録を追加" ボタンが表示されない

  @smoke
  Scenario: 投稿者ログイン時 BottomNav に「記録を追加」ボタンが表示される
    Given Firebase エミュレーターに接続している
    And エミュレーターで "poster" ロールのユーザーとしてログインしている
    When ユーザーがホーム画面に移動する
    Then BottomNav に "記録を追加" ボタンが表示される
    And BottomNav に "ログアウト" リンクが表示される
