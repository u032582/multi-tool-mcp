# マルチツールMCPサーバー

Dockerで動作するSTDIO型のModel Context Protocol (MCP)サーバーです。

## 機能

- **Base64エンコード/デコード**: テキストのBase64形式への変換と復元

## プロジェクト構成

```
multi-tool-mcp/
├── src/
│   └── index.ts         # MCPサーバーのメイン実装
├── Dockerfile          # Dockerイメージのビルド設定
├── docker-compose.yml  # Docker Composeの設定
├── package.json        # Node.jsの依存関係
├── tsconfig.json       # TypeScriptの設定
└── README.md          # このファイル
```

## セットアップ

### ローカル開発

```bash
# 依存関係のインストール
npm install

# 開発モードで実行
npm run dev

# ビルド
npm run build

# プロダクションモードで実行
npm start
```

### Dockerでの実行

```bash
# Dockerイメージのビルド
docker-compose build

# コンテナの起動
docker-compose up -d

# ログの確認
docker-compose logs -f

# コンテナの停止
docker-compose down
```

### 単体のDockerコンテナとして実行

```bash
# イメージのビルド
docker build -t multi-tool-mcp .

# コンテナの実行（インタラクティブモード）
docker run -it multi-tool-mcp
```

## Claude Desktopでの設定

Claude Desktopの設定ファイル（`claude_desktop_config.json`）に以下を追加：

### Dockerを使用する場合

```json
{
  "mcpServers": {
    "multi-tool": {
      "command": "docker",
      "args": ["run", "-i", "--rm", "multi-tool-mcp:latest"]
    }
  }
}
```

### ローカルで実行する場合

```json
{
  "mcpServers": {
    "multi-tool": {
      "command": "node",
      "args": ["/path/to/multi-tool-mcp/dist/index.js"]
    }
  }
}
```

## 利用可能なツール

### base64_encode

テキストをBase64形式にエンコードします。

**パラメータ:**
- `text` (string, required): エンコードするテキスト

**例:**
```json
{
  "tool": "base64_encode",
  "arguments": {
    "text": "Hello, World!"
  }
}
```

**レスポンス:** `SGVsbG8sIFdvcmxkIQ==`

### base64_decode

Base64形式のテキストをデコードします。

**パラメータ:**
- `encoded` (string, required): デコードするBase64文字列

**例:**
```json
{
  "tool": "base64_decode",
  "arguments": {
    "encoded": "SGVsbG8sIFdvcmxkIQ=="
  }
}
```

**レスポンス:** `Hello, World!`

## 開発

### 新しいツールの追加

1. `src/index.ts`の`TOOLS`配列に新しいツール定義を追加
2. `CallToolRequestSchema`ハンドラーに実装を追加
3. ビルドしてテスト

### テスト

```bash
# TypeScriptのコンパイルチェック
npm run build

# Dockerイメージのビルドテスト
docker-compose build

# 実行テスト
npm run dev
```

## トラブルシューティング

### Dockerコンテナが起動しない

```bash
# ログを確認
docker-compose logs mcp-server

# コンテナの状態を確認
docker-compose ps
```

### ビルドエラー

```bash
# node_modulesをクリアして再インストール
rm -rf node_modules package-lock.json
npm install
```

## ライセンス

MIT