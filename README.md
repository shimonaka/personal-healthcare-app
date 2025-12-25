# Personal Healthcare App

パーソナルヘルスケア管理アプリ - 健康データを一元管理し、年齢に基づく検査スケジュールを追跡できるWebアプリケーションです。

![Dashboard](docs/images/dashboard.png)

## 🌟 機能

- **健康スコア**: 血液検査結果と検査受診状況から総合的な健康スコアを算出
- **検査スケジュール管理**: 年齢・性別に応じた推奨検査の受診状況を追跡
- **データ可視化**: 週間アクティビティ、体重推移などをグラフで表示
- **血液検査データ管理**: 主要な検査項目の値と傾向を記録
- **データエクスポート/インポート**: JSONファイルでバックアップ・復元
- **iOSヘルスケア連携**: ショートカットアプリ経由でデータ連携

## 🔒 セキュリティ

**全てのデータはブラウザのLocalStorageに保存されます。**

- サーバーへのデータ送信は一切ありません
- データは完全にあなたのデバイス内に保持されます
- 第三者がアクセスすることはできません

⚠️ **注意**: ブラウザのキャッシュをクリアするとデータが消えます。定期的にエクスポート機能でバックアップを取ってください。

## 🚀 セットアップ

```bash
# リポジトリをクローン
git clone https://github.com/ShunsukeHayashi/personal-healthcare-app.git

# ディレクトリに移動
cd personal-healthcare-app

# 依存関係をインストール
npm install

# 開発サーバーを起動
npm run dev
```

## 📱 iOSヘルスケア連携

iOSの「ショートカット」アプリを使って、ヘルスケアデータをこのアプリにインポートできます。

### 方法1: 手動でショートカットを作成

1. **iPhoneで「ショートカット」アプリを開く**

2. **新規ショートカットを作成**し、以下のアクションを追加:

   ```
   1. ヘルスケアサンプルを検索
      - 種類: 体重
      - 開始日: 1日前
      - ソート: 開始日
      - リミット: 1

   2. テキスト
      {
        "healthData": {
          "weight": [体重の値],
          "exportedAt": [現在の日付]
        }
      }

   3. ファイルを保存
      - 保存先: iCloud Drive または AirDrop
      - ファイル名: healthcare-export.json
   ```

3. **ショートカットを実行**してJSONファイルを生成

4. **ファイルをPCに転送**（AirDrop、iCloud、メールなど）

5. **このアプリで「データ管理」→「インポート」**を選択してファイルを読み込み

### 対応するデータ形式

```json
{
  "healthData": {
    "weight": 65.5,
    "height": 170,
    "birthDate": "1990-01-15",
    "bloodTest": {
      "glucose": 95,
      "cholesterolTotal": 180
    }
  }
}
```

### 取り込めるデータ

| データ種類 | JSONキー | 説明 |
|-----------|----------|------|
| 体重 | `weight` | kg単位 |
| 身長 | `height` | cm単位 |
| 生年月日 | `birthDate` | YYYY-MM-DD形式 |
| 血糖値 | `bloodTest.glucose` | mg/dL |
| 総コレステロール | `bloodTest.cholesterolTotal` | mg/dL |

## 📤 データのバックアップ

1. 画面右上の「データ管理」ボタンをクリック
2. 「データをエクスポート」を選択
3. `healthcare-data-YYYY-MM-DD.json`ファイルがダウンロードされます
4. このファイルを安全な場所に保存してください

## 🛠️ 技術スタック

- **React** - UIフレームワーク
- **Tailwind CSS v4** - スタイリング
- **Recharts** - データ可視化
- **Lucide React** - アイコン
- **date-fns** - 日付処理
- **Vite** - ビルドツール

## 📝 ライセンス

MIT License

## 👤 作者

Shunsuke Hayashi
