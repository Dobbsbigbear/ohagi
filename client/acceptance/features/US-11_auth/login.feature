# US-11: ログイン・ログアウト
# Firebase Auth（Google / Yahoo）によるログイン・ログアウトと
# ニックネーム設定、リダイレクト動作を検証する。
# Firebase Auth Emulator を使用する。

@US-11 @auth
Feature: ログイン・ログアウト
  As a ユーザー
  I want to Google または Yahoo アカウントでログイン・ログアウトしたい
  So that 記録の追加・編集・削除などの操作が行える

  Background:
    Given アプリケーションが起動している
    And Firebase エミュレーターに接続している

  # --- ログイン画面 ---

  @smoke
  Scenario: ログイン画面に Google と Yahoo のボタンが表示される
    When ユーザーが "/login" に移動する
    Then "Google でログイン" ボタンが表示される
    And "Yahoo でログイン" ボタンが表示される

  # --- 未ログイン時のリダイレクト ---

  @smoke
  Scenario: 未ログイン状態で記録フォームにアクセスするとログイン画面にリダイレクトされる
    Given ユーザーはログインしていない
    When ユーザーが "/record" に移動する
    Then "/login" ページが表示される

  Scenario: 未ログイン状態で管理画面にアクセスするとログイン画面にリダイレクトされる
    Given ユーザーはログインしていない
    When ユーザーが "/admin/users" に移動する
    Then "/login" ページが表示される

  # --- ログイン成功 ---

  @smoke
  Scenario: ログイン成功後にホーム画面へリダイレクトされる
    Given ユーザーはログインしていない
    When エミュレーターで "poster" ロールのユーザーとしてログインする
    Then ホーム画面が表示される

  Scenario: 初回ログイン時にニックネーム設定モーダルが表示される
    Given Firestore にユーザードキュメントが存在しない
    When エミュレーターで新規ユーザーとしてログインする
    Then ニックネーム設定モーダルが表示される
    When ニックネーム "テストユーザー" を入力して保存する
    Then モーダルが閉じる
    And BottomNav に "テストユーザー" が表示される

  # --- BottomNav 表示切り替え ---

  @smoke
  Scenario: 未ログイン時 BottomNav に「ログイン」リンクが表示される
    Given ユーザーはログインしていない
    When ユーザーがホーム画面に移動する
    Then BottomNav に "ログイン" リンクが表示される

  Scenario: ログイン済み時 BottomNav に「ログアウト」が表示される
    Given エミュレーターで "poster" ロールのユーザーとしてログインしている
    When ユーザーがホーム画面に移動する
    Then BottomNav に "ログアウト" リンクが表示される

  # --- ログアウト ---

  Scenario: ログアウトすると未ログイン状態に戻る
    Given エミュレーターで "poster" ロールのユーザーとしてログインしている
    When "ログアウト" をタップする
    Then BottomNav に "ログイン" リンクが表示される
