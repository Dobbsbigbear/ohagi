# US-13: ユーザー管理
# 管理者がユーザー一覧の閲覧・ロール変更・削除を行えることを検証する。

@US-13 @admin
Feature: ユーザー管理
  As a システム管理者
  I want to アプリのユーザーを管理したい
  So that 不適切なユーザーのロールを変更・削除できる

  Background:
    Given アプリケーションが起動している
    And Firebase エミュレーターに接続している
    And エミュレーターで "admin" ロールのユーザーとしてログインしている

  # --- 管理画面アクセス ---

  @smoke
  Scenario: 管理者はユーザー管理画面を閲覧できる
    Given Firestore に 3 件のユーザーが存在する
    When ユーザーが "/admin/users" に移動する
    Then "ユーザー管理" が表示される
    And ユーザー一覧に 3 件表示される

  Scenario: ユーザー一覧にニックネーム・メール・ロールが表示される
    Given Firestore に "テストユーザー" という名前の poster ロールのユーザーが存在する
    When ユーザーが "/admin/users" に移動する
    Then "テストユーザー" が表示される
    And そのユーザーのロールとして "投稿者" が表示される

  # --- ロール変更 ---

  @smoke
  Scenario: 管理者はユーザーのロールを変更できる
    Given Firestore に poster ロールのユーザーが 1 件存在する
    When ユーザーが "/admin/users" に移動する
    And そのユーザーのロールを "管理者" に変更する
    Then そのユーザーのロールとして "管理者" が表示される

  # --- ユーザー削除 ---

  @smoke
  Scenario: 管理者はユーザーを削除できる
    Given Firestore に 2 件のユーザーが存在する
    When ユーザーが "/admin/users" に移動する
    And 最初のユーザーの削除ボタンをタップする
    And 確認ダイアログで "OK" をタップする
    Then ユーザー一覧に 1 件表示される

  Scenario: 削除をキャンセルするとユーザーが残る
    Given Firestore に 2 件のユーザーが存在する
    When ユーザーが "/admin/users" に移動する
    And 最初のユーザーの削除ボタンをタップする
    And 確認ダイアログで "キャンセル" をタップする
    Then ユーザー一覧に 2 件表示される

  # --- 初代管理者自動昇格 ---

  Scenario: 最初にログインしたユーザーが管理者に自動昇格される
    Given Firestore のユーザーコレクションが空の状態
    When エミュレーターで新規ユーザーとしてログインする
    And ニックネーム "初代管理者" を入力して保存する
    Then Firestore のそのユーザーのロールが "admin" になっている
