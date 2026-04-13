# Design Document: kiro-swimming-animation

## Overview

画面タップでkiroキャラクターが左から右へ泳ぎ、ランダムな位置で停止し、停止中にタップすると「ごめん」リアクションを見せるインタラクティブなアニメーション機能。

Next.js App Router の Client Component として実装する。状態機械（State Machine）パターンで4つの状態（Idle → Swimming → Stopped → Gomen → Idle）を管理し、CSS アニメーションで滑らかな移動を実現する。

## Architecture

```mermaid
graph TD
    A[page.tsx<br/>Server Component] --> B[KiroSwimmer<br/>Client Component]
    B --> C[useKiroState<br/>カスタムフック]
    B --> D[KiroCharacter<br/>表示コンポーネント]
    C --> E[State Machine<br/>Idle/Swimming/Stopped/Gomen]
```

- `page.tsx` — Server Component。`KiroSwimmer` をインポートして配置する
- `KiroSwimmer` — `'use client'` を持つエントリーポイント。画面全体のタップハンドラと状態に応じたレンダリングを担う
- `useKiroState` — 状態遷移ロジック・タイマー管理・StopPosition 計算を担うカスタムフック
- `KiroCharacter` — 現在の状態に応じた画像と位置スタイルを描画する純粋なコンポーネント

## Components and Interfaces

### KiroSwimmer

```tsx
// app/components/KiroSwimmer.tsx
'use client'

export default function KiroSwimmer(): JSX.Element
```

- 画面全体に `position: fixed; inset: 0` の透明オーバーレイを配置し、タップイベントを受け取る
- `useKiroState` フックから状態と操作を取得してレンダリングする
- `IdleState` 以外のとき `KiroCharacter` を表示する

### useKiroState

```ts
type KiroState = 'idle' | 'swimming' | 'stopped' | 'gomen'

interface KiroStateResult {
  state: KiroState
  stopPosition: number        // 画面幅に対する % (20〜80)
  swimY: number               // キャラクターのY座標 (vh)
  onScreenTap: () => void     // 画面タップ時のハンドラ
  onKiroTap: (e: React.MouseEvent | React.TouchEvent) => void  // kiroタップ時のハンドラ
}

function useKiroState(): KiroStateResult
```

- `useState` で `state`, `stopPosition`, `swimY` を管理
- `useEffect` で GomenState のタイマー（3000ms）を管理
- `stopPosition` は `Math.random()` で 20〜80 の範囲で決定

### KiroCharacter

```tsx
interface KiroCharacterProps {
  state: Exclude<KiroState, 'idle'>
  stopPosition: number
  swimY: number
  onKiroTap: (e: React.MouseEvent | React.TouchEvent) => void
}

function KiroCharacter(props: KiroCharacterProps): JSX.Element
```

- `state` に応じて表示する画像パスを切り替える
- `swimming` 時は CSS アニメーションクラスを適用し左端から `stopPosition%` まで移動
- `stopped` / `gomen` 時は `stopPosition%` の位置に固定表示

## Data Models

### KiroState（状態機械）

```
Idle ──[画面タップ]──▶ Swimming
Swimming ──[アニメーション終了]──▶ Stopped
Stopped ──[kiroタップ]──▶ Gomen
Gomen ──[3000ms経過]──▶ Idle
```

| 状態 | 表示画像 | タップ操作 |
|------|----------|-----------|
| `idle` | なし | 画面タップで Swimming へ |
| `swimming` | kiro-oyogu.png | kiro タップ無効、画面タップ無視 |
| `stopped` | kiro-hutuu.png | kiro タップで Gomen へ |
| `gomen` | kiro-gomen.png | 全タップ無視（タイマー継続） |

### StopPosition の決定

```ts
const stopPosition = Math.floor(Math.random() * 61) + 20  // 20〜80 (%)
```

Swimming 開始時に一度だけ計算し、アニメーションの終点と停止位置の両方に使用する。

### CSS アニメーション

```css
@keyframes kiro-swim {
  from { left: -10%; }
  to   { left: var(--stop-position); }
}
```

`--stop-position` CSS カスタムプロパティに `stopPosition%` を渡し、アニメーション終了後（`animation-fill-mode: forwards`）にその位置を維持する。アニメーション終了は `onAnimationEnd` イベントで検知して `stopped` へ遷移する。

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: StopPosition は常に有効範囲内

*For any* Swimming 開始イベントに対して、決定される StopPosition は必ず画面幅の 20% 以上 80% 以下の値である。

**Validates: Requirements 2.1**

### Property 2: 非 Idle 状態では画面タップを無視する

*For any* `swimming` / `stopped` / `gomen` 状態において、画面タップ（onScreenTap）を受け取っても状態は変化せず、新たな kiro が登場しない。

**Validates: Requirements 1.4**

### Property 3: Swimming 中は kiro タップが無効

*For any* `swimming` 状態において、kiro 要素へのタップイベント（onKiroTap）が発生しても状態は `swimming` のまま変化しない。

**Validates: Requirements 1.3**

### Property 4: Gomen タイマーはタップでリセットされない

*For any* `gomen` 状態中に任意のタイミングで追加タップが発生しても、3000ms のカウントダウンは中断・リセットされず、最初の遷移から 3000ms 後に必ず `idle` へ戻る。

**Validates: Requirements 3.4**

### Property 5: 状態と表示画像の対応は常に一致する

*For any* `swimming` / `stopped` / `gomen` のいずれかの状態値に対して、レンダリングされる画像 src は要件で定義された対応表（`swimming` → `/kiro-oyogu.png`、`stopped` → `/kiro-hutuu.png`、`gomen` → `/kiro-gomen.png`）と常に一致する。

**Validates: Requirements 1.1, 2.3, 3.1, 3.2, 4.1, 4.2, 4.3**

## Error Handling

| ケース | 対応 |
|--------|------|
| 画像読み込み失敗 | `alt` テキストを表示（アニメーション状態は継続） |
| `window` 未定義（SSR） | `useEffect` 内でのみ `window` を参照し SSR エラーを回避 |
| 連打・高速タップ | 状態チェックにより Idle 以外では新規 Swimming を開始しない |
| タイマー二重登録 | `useEffect` のクリーンアップ関数で `clearTimeout` を実行 |

## Testing Strategy

### ユニットテスト（例示ベース）

- `useKiroState` フックの各状態遷移を `@testing-library/react` の `renderHook` でテスト
- `KiroCharacter` が各状態で正しい `src` を持つ `<img>` を描画することを確認
- `stopPosition` が 20〜80 の範囲に収まることを確認（具体的な境界値）

### プロパティベーステスト（fast-check）

Property-based testing には [fast-check](https://github.com/dubzzz/fast-check) を使用する（TypeScript ネイティブ対応、Next.js / Vitest との相性が良い）。各プロパティテストは最低 100 回イテレーションを実行する。

```ts
// Feature: kiro-swimming-animation, Property 1: StopPosition は常に有効範囲内
fc.assert(fc.property(fc.integer(), () => {
  const pos = computeStopPosition()
  return pos >= 20 && pos <= 80
}), { numRuns: 100 })
```

```ts
// Feature: kiro-swimming-animation, Property 2: 非 Idle 状態では追加タップを無視する
fc.assert(fc.property(
  fc.constantFrom('swimming', 'stopped', 'gomen'),
  (state) => {
    const result = applyScreenTap(state)
    return result === state
  }
), { numRuns: 100 })
```

```ts
// Feature: kiro-swimming-animation, Property 5: 状態と表示画像の対応は常に一致する
fc.assert(fc.property(
  fc.constantFrom('swimming', 'stopped', 'gomen'),
  (state) => {
    const src = getImageSrc(state)
    const expected = IMAGE_MAP[state]
    return src === expected
  }
), { numRuns: 100 })
```

### インテグレーションテスト

- `KiroSwimmer` を実際の DOM にマウントし、タップ → アニメーション終了 → 停止 → タップ → Gomen → Idle の一連のフローを確認
- `@testing-library/user-event` でタップイベントをシミュレート
