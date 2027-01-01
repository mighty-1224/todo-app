# To-do App

タスクの追加・編集・削除・完了状態の管理ができるWebアプリです。

![To-Doアプリの画面](./doc/screenshot.png)

## 概要

HTML, JavaScript, CSS, Node.js, SQLiteを使用して開発したタスク管理アプリです。

フロントエンドとバックエンド間でHTTP通信を行い、SQLiteにタスクを保存することでデータを永続化しています。

## 開発目的

ブラウザでWebページを表示しているときに、内部でどのような処理が行われているのかを理解するために開発しました。

実際に手を動かしながら、フロントエンド・バックエンド・データベースの役割や、それぞれの連携について学ぶことを目的としています。

学習にはCodexを活用し、実装方針の相談やコードレビューを受けながら、コードは自分で実装する方針で進めました。

## 主な機能

- タスクの追加・編集・削除
- チェックボックスによる完了状態の管理
- SQLiteによるデータの永続化
- レスポンシブデザインによるPC・スマートフォン対応

## 使用技術

| 分類 | 使用技術 |
|---|---|
| フロントエンド | HTML, JavaScript, CSS |
| バックエンド | Node.js |
| データベース | SQLite |
| バージョン管理 | Git |
| 開発環境 | Visual Studio Code |

## ディレクトリ構成

```text
todo-app/
├── doc/
│   └── screenshot.png
├── server/
│   ├── public/
│   │   ├── index.html
│   │   ├── script.js
│   │   └── style.css
│   ├── server.mjs
│   ├── taskRepository.mjs
│   └── database.mjs
├── index.html
├── script.js
├── style.css
├── .gitignore
└── README.md
```

ルートディレクトリのHTML・CSS・JavaScriptは、localStorageを使用して作成した初期版です。

現在のNode.js・SQLiteを使用したアプリはserverディレクトリ内にあります。

## 起動方法

1. 必要な実行環境：

- Node.js（動作確認環境：v26.15.0）
- Git

2. リポジトリのクローン 

```bash
git clone https://github.com/mighty-1224/todo-app.git
```

3. プロジェクトフォルダへの移動

```bash
cd todo-app
```

4. サーバーの起動

```bash
node server/server.mjs
```

5. ブラウザからのアクセス

サーバーを起動した状態で、以下のURLにアクセスしてください。

http://127.0.0.1:3000/

## 工夫した点

- 共通処理の関数化
  - 重複する処理を関数にまとめることで、仕様変更時の修正箇所を削減しました。
- 責務の分離
  - HTTP通信とデータベース操作を別ファイルに分離し、それぞれの処理を独立して変更しやすい構成にしました。

## 今後の課題

- 完了状態によるタスクの絞り込み
- タスクの登録日時の表示
- ユーザーが設定したタグによるグループ分け