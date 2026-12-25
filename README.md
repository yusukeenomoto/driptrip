# driptrip

[driptrip.eeenoooo.com](https://driptrip.eeenoooo.com) で動く、Processing から p5.js に移植した4つの作品です。原作は各 driptrip_00X ディレクトリにあります。

| 作品 | 操作 |
| --- | --- |
| [001 Orbit](https://driptrip.eeenoooo.com/#001) | 長押しで粒子を集め、離すと軌道に戻ります。横位置がノイズ、縦位置が速度に影響します。I で白黒反転。 |
| [002 Ephemeral Bubbles](https://driptrip.eeenoooo.com/#002) | 指やマウスで泡を押しのけます。押している間は周囲の泡が消えます。 |
| [003 Smoke](https://driptrip.eeenoooo.com/#003) | 下から立ちのぼる煙をドラッグでかき混ぜます。R でリセット。 |
| [004 Tunnel](https://driptrip.eeenoooo.com/#004) | マウス移動かタップで45秒間開始。上または左で加速、下または右で減速。上下キーでも調整でき、逆走も可能です。S で PNG 保存。 |

左右キーか右下の矢印で作品を切り替えます。右上で一時停止・全画面表示ができます。全画面表示からは Esc またはダブルタップで戻ります。ブラウザが全画面に対応しない場合は操作ボタンのみ隠れます。

各端末が独立して描画します。原作の解像度を維持し、画面に合わせて縮尺を調整します。乱数や端末の描画速度によって見え方が変わります。

## 開発とデプロイ

Node.js 22.19.0 以上と npm を使用します。初回は `npm ci` でプロジェクト用の Cloudflare CLI（cf）を含む依存関係をインストールします。

- `npm run dev` で静的ファイルを用意して `cf dev` を起動します。src の編集後は別のターミナルで `npm run assets` を実行して dist を更新します。
- `npm run build` は src と p5.js、ライセンスを dist にコピーし、`cf build` で公開用ファイルを .cloudflare/output に生成します。
- `npm run deploy -- --dry-run` で公開せずにビルドとデプロイ設定を確認できます。
- `npx cf auth login` でログインし、`npm run deploy` で静的ファイルを更新して `cf deploy` を実行します。公開先は Workers Static Assets です。

Worker 名と独自ドメインは cloudflare.config.ts に設定しています。cf が内部で使用する Wrangler の設定は wrangler.config.ts にあり、静的ファイルの参照先を dist に指定しています。
