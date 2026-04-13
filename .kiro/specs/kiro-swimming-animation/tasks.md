# Implementation Plan: kiro-swimming-animation

## Overview

KiroSwimmer（Client Component）+ useKiroState（カスタムフック）+ KiroCharacter（描画コンポーネント）の3層構成で実装する。状態機械パターンで Idle → Swimming → Stopped → Gomen → Idle の遷移を管理し、CSS アニメーションでキャラクターを移動させる。

## Tasks

- [x] 1. テスト環境のセットアップ
  - fast-check、vitest、@testing-library/react、@testing-library/user-event を devDependencies に追加する
  - `vitest.config.ts` を作成し、jsdom 環境・パスエイリアスを設定する
  - `package.json` の scripts に `"test": "vitest --run"` を追加する
  - _Requirements: 全般_

- [x] 2. CSS アニメーションの定義
  - [x] 2.1 `app/globals.css` に `@keyframes kiro-swim` を追加する
    - `from { left: -10%; }` → `to { left: var(--stop-position); }` のキーフレームを定義する
    - `.kiro-swimming` クラスに `animation-fill-mode: forwards` を設定する
    - _Requirements: 1.2_

- [x] 3. `useKiroState` カスタムフックの実装
  - [x] 3.1 `app/hooks/useKiroState.ts` を作成し、型定義と初期状態を実装する
    - `KiroState` 型（`'idle' | 'swimming' | 'stopped' | 'gomen'`）と `KiroStateResult` インターフェースを定義する
    - `useState` で `state`、`stopPosition`（20〜80）、`swimY` を初期化する
    - _Requirements: 1.1, 2.1_
  - [x] 3.2 `onScreenTap` ハンドラを実装する
    - `idle` 状態のときのみ `stopPosition` を計算して `swimming` へ遷移する
    - `swimming` / `stopped` / `gomen` 状態では何もしない
    - _Requirements: 1.1, 1.2, 1.4_
  - [x] 3.3 `onKiroTap` ハンドラを実装する
    - `stopped` 状態のときのみ `gomen` へ遷移する
    - `swimming` 状態ではイベントを無視する
    - _Requirements: 1.3, 3.1_
  - [x] 3.4 GomenState タイマーを `useEffect` で実装する
    - `gomen` 遷移時に `setTimeout(3000ms)` で `idle` へ戻す
    - クリーンアップ関数で `clearTimeout` を実行してタイマー二重登録を防ぐ
    - _Requirements: 3.3, 3.4_
  - [ ]* 3.5 `useKiroState` のプロパティテストを書く（Property 1）
    - **Property 1: StopPosition は常に有効範囲内**
    - `computeStopPosition()` を任意の入力に対して実行し、結果が 20 以上 80 以下であることを検証する
    - **Validates: Requirements 2.1**
  - [ ]* 3.6 `useKiroState` のプロパティテストを書く（Property 2）
    - **Property 2: 非 Idle 状態では画面タップを無視する**
    - `swimming` / `stopped` / `gomen` 状態で `onScreenTap` を呼んでも状態が変化しないことを検証する
    - **Validates: Requirements 1.4**
  - [ ]* 3.7 `useKiroState` のプロパティテストを書く（Property 3）
    - **Property 3: Swimming 中は kiro タップが無効**
    - `swimming` 状態で `onKiroTap` を呼んでも状態が `swimming` のままであることを検証する
    - **Validates: Requirements 1.3**
  - [ ]* 3.8 `useKiroState` のプロパティテストを書く（Property 4）
    - **Property 4: Gomen タイマーはタップでリセットされない**
    - `gomen` 状態中に追加タップが発生しても、最初の遷移から 3000ms 後に `idle` へ戻ることを検証する
    - **Validates: Requirements 3.4**

- [x] 4. チェックポイント — テストがすべてパスすることを確認する
  - Ensure all tests pass, ask the user if questions arise.

- [x] 5. `KiroCharacter` コンポーネントの実装
  - [x] 5.1 `app/components/KiroCharacter.tsx` を作成する
    - `KiroCharacterProps` インターフェースを定義する（`state`、`stopPosition`、`swimY`、`onKiroTap`）
    - `state` に応じて画像パスを切り替える（`/kiro-oyogu.png` / `/kiro-hutuu.png` / `/kiro-gomen.png`）
    - `next/image` の `Image` コンポーネントを使用して画像を表示する
    - _Requirements: 4.1, 4.2, 4.3, 4.4_
  - [x] 5.2 `swimming` 状態の CSS アニメーションスタイルを適用する
    - `--stop-position` CSS カスタムプロパティを `stopPosition%` にセットする
    - `kiro-swimming` クラスを適用し、`onAnimationEnd` で `stopped` 遷移コールバックを呼ぶ
    - `stopped` / `gomen` 時は `left: stopPosition%` の固定位置スタイルを適用する
    - _Requirements: 1.2, 2.2_
  - [ ]* 5.3 `KiroCharacter` のプロパティテストを書く（Property 5）
    - **Property 5: 状態と表示画像の対応は常に一致する**
    - `swimming` / `stopped` / `gomen` の各状態値に対してレンダリングされる `src` が要件の対応表と一致することを検証する
    - **Validates: Requirements 1.1, 2.3, 3.1, 3.2, 4.1, 4.2, 4.3**

- [x] 6. `KiroSwimmer` Client Component の実装
  - [x] 6.1 `app/components/KiroSwimmer.tsx` を作成する
    - ファイル先頭に `'use client'` ディレクティブを追加する
    - `useKiroState` フックから状態と操作を取得する
    - 画面全体に `position: fixed; inset: 0` の透明オーバーレイを配置し、`onScreenTap` を接続する
    - _Requirements: 1.1, 1.4_
  - [x] 6.2 状態に応じた `KiroCharacter` のレンダリングを実装する
    - `idle` 以外の状態のときのみ `KiroCharacter` を表示する
    - `onAnimationEnd` コールバックを `useKiroState` の `stopped` 遷移に接続する
    - _Requirements: 1.1, 2.2, 2.3_

- [x] 7. `page.tsx` への組み込み
  - `app/page.tsx` に `KiroSwimmer` をインポートして配置する
  - Server Component として `KiroSwimmer` を子要素として含める
  - _Requirements: 1.1_

- [x] 8. 最終チェックポイント — すべてのテストがパスすることを確認する
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- `*` が付いたサブタスクはオプションで、MVP を優先する場合はスキップ可能
- 各タスクは対応する要件番号を参照しており、トレーサビリティを確保している
- プロパティテストは fast-check で最低 100 回イテレーションを実行する
- `window` への参照は `useEffect` 内のみで行い、SSR エラーを回避する
