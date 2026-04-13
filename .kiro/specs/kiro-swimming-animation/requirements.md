# Requirements Document

## Introduction

画面の何もない場所をタップすると、kiroキャラクターが左から右へ泳ぐアニメーションで登場し、ランダムな位置で停止する。停止したkiroをタップすると「ごめん」の画像に切り替わり、約3秒後に元の状態に戻る。Next.jsアプリ上でClient Componentとして実装する。

## Glossary

- **KiroSwimmer**: 画面上を泳ぐkiroキャラクターを管理するClient Component
- **SwimAnimation**: kiroが左端から右方向へ移動するCSSアニメーション
- **StopPosition**: kiroがアニメーション終了後に停止するランダムなX座標（画面幅の20%〜80%の範囲）
- **IdleState**: kiroが画面上に存在しない初期状態
- **SwimmingState**: kiroが左から右へ移動中の状態
- **StoppedState**: kiroがランダム位置で停止している状態
- **GomenState**: kiroをタップ後に「ごめん」画像を表示している状態

## Requirements

### Requirement 1: 画面タップによるkiro登場

**User Story:** ユーザーとして、画面の何もない場所をタップしたとき、kiroが泳いで登場してほしい。そうすることで、インタラクティブな演出を楽しめる。

#### Acceptance Criteria

1. WHEN ユーザーが画面の何もない場所をタップする, THE KiroSwimmer SHALL kiro-oyogu.png を使用したkiroキャラクターを画面左端から表示する
2. WHEN ユーザーが画面の何もない場所をタップする, THE KiroSwimmer SHALL SwimAnimation を開始し、kiroを左から右方向へ移動させる
3. WHILE SwimmingState である, THE KiroSwimmer SHALL kiroのタップ操作を無効にする
4. IF KiroSwimmer が SwimmingState または StoppedState または GomenState である, THEN THE KiroSwimmer SHALL 新たなタップによる追加のkiro登場を無視する

### Requirement 2: ランダム位置での停止

**User Story:** ユーザーとして、kiroが毎回異なる位置で停止してほしい。そうすることで、予測できない楽しさを感じられる。

#### Acceptance Criteria

1. WHEN SwimAnimation が開始される, THE KiroSwimmer SHALL 画面幅の20%以上80%以下の範囲でランダムなStopPositionを決定する
2. WHEN kiroがStopPositionに到達する, THE KiroSwimmer SHALL SwimAnimation を停止し、StoppedState に遷移する
3. WHILE StoppedState である, THE KiroSwimmer SHALL kiro-hutuu.png を表示する

### Requirement 3: タップによる「ごめん」リアクション

**User Story:** ユーザーとして、停止しているkiroをタップしたとき、ごめんのリアクションを見たい。そうすることで、キャラクターとのインタラクションを楽しめる。

#### Acceptance Criteria

1. WHEN ユーザーが StoppedState のkiroをタップする, THE KiroSwimmer SHALL kiro-gomen.png に画像を切り替え、GomenState に遷移する
2. WHILE GomenState である, THE KiroSwimmer SHALL kiro-gomen.png を表示し続ける
3. WHEN GomenState への遷移から3000ミリ秒が経過する, THE KiroSwimmer SHALL IdleState に遷移し、kiroを画面から消す
4. IF GomenState 中にユーザーが画面をタップする, THEN THE KiroSwimmer SHALL タイマーをリセットせず、3000ミリ秒のカウントを継続する

### Requirement 4: 画像アセットの使用

**User Story:** 開発者として、publicフォルダの既存画像を正しく使用したい。そうすることで、デザインの一貫性を保てる。

#### Acceptance Criteria

1. THE KiroSwimmer SHALL SwimmingState において `/kiro-oyogu.png` を表示する
2. THE KiroSwimmer SHALL StoppedState において `/kiro-hutuu.png` を表示する
3. THE KiroSwimmer SHALL GomenState において `/kiro-gomen.png` を表示する
4. THE KiroSwimmer SHALL next/image の Image コンポーネントを使用して各画像を表示する
