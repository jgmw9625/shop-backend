# shop-backend

以 Node.js + Express 5 建立的商店後端 API，使用 MySQL 儲存資料，並以 JWT（雙 token）做登入驗證。

## 技術與需求

- Node.js 20 以上、pnpm
- Docker Desktop（用來執行 MySQL）
- 套件：express、mysql2、jsonwebtoken、bcryptjs、cors、dotenv

## 快速開始

```powershell
# 1. 安裝套件
pnpm install

# 2. 建立設定檔，並填入 DB_PASSWORD、兩組 TOKEN_SECRET、ADMIN_PASSWORD
copy .env.example .env

# 3. 啟動 MySQL（需先開啟 Docker Desktop）
docker compose up -d

# 4. 建立管理員（帳密讀取自 .env 的 ADMIN_ACCOUNT / ADMIN_PASSWORD）
node scripts/seed-admin.js

# 5. 啟動後端
pnpm run dev
```

看到以下兩行代表成功：

```
MySQL 連線成功
後端伺服器已啟動：http://localhost:3000
```

## 環境變數（.env）

`.env` 不會被提交到 Git，完整欄位請看 [.env.example](.env.example)。

| 變數 | 說明 |
|---|---|
| `PORT` | 後端監聽的 port |
| `AUTH_TOKEN_SECRET` | authToken（7 天）的簽章密鑰 |
| `ACCESS_TOKEN_SECRET` | accessToken（5 分鐘）的簽章密鑰 |
| `DB_HOST` / `DB_PORT` / `DB_USER` / `DB_NAME` | 資料庫連線資訊 |
| `DB_PASSWORD` | MySQL root 密碼，**第一次啟動容器時就會被設定** |
| `DB_CONNECTION_LIMIT` | 連線池大小 |
| `DB_ALLOW_PUBLIC_KEY_RETRIEVAL` | 僅限本機開發設為 `true`；正式環境請留空並改用 TLS |
| `ADMIN_ACCOUNT` / `ADMIN_PASSWORD` / `ADMIN_NAME` | 初始管理員，只給 `scripts/seed-admin.js` 使用 |

## Docker 指令（MySQL）

以下指令都在專案根目錄執行，設定檔是 [docker-compose.yml](docker-compose.yml)。
使用前請先**開啟 Docker Desktop**，並等它顯示 Engine running。

| 指令 | 說明 | 資料會消失嗎 |
|---|---|---|
| `docker compose up -d` | 建立並在背景啟動 MySQL（第一次會自動建表） | 否 |
| `docker compose ps` | 查看容器狀態 | 否 |
| `docker compose start` | 啟動已存在但停止的容器 | 否 |
| `docker compose stop` | 暫停容器 | 否 |
| `docker compose logs mysql` | 查看日誌（排錯用） | 否 |
| `docker compose logs -f mysql` | 即時追蹤日誌，`Ctrl+C` 離開（不會停掉容器） | 否 |
| `docker compose down` | 移除容器 | 否（資料在 volume） |
| `docker compose down -v` | 移除容器**和所有資料** | **是，會全部清空** |

> `-d` 是 detach，代表在背景執行，不佔用終端機。

### 進入資料庫

```powershell
docker exec -it shop-mysql mysql -uroot -p
```

### 備份與還原（請使用 Git Bash，避免中文編碼損壞）

```bash
# 備份
docker exec shop-mysql sh -c 'mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD" --databases shop' > shop-backup.sql

# 還原
docker exec -i shop-mysql sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD"' < shop-backup.sql
```

備份檔含有使用者資料，請勿提交到 Git。

### 重新初始化資料庫

資料表由 [sql/schema.sql](sql/schema.sql) 在**第一次啟動、資料目錄為空時**自動建立。
修改 `schema.sql`，或想重設 root 密碼時，需要清空資料後重建：

```powershell
docker compose down -v
docker compose up -d
node scripts/seed-admin.js
```

### 每天的使用流程

1. 開啟 Docker Desktop。
2. `docker compose ps`，若容器沒有在跑，執行 `docker compose start`。
3. `pnpm run dev`。

## 常見錯誤

| 訊息 | 原因與處理 |
|---|---|
| `ECONNREFUSED` | MySQL 沒啟動：確認 Docker Desktop 已開啟，並執行 `docker compose start` |
| `ER_ACCESS_DENIED_ERROR` | `.env` 的 `DB_PASSWORD` 與容器初始化時不同，見上方「重新初始化資料庫」 |
| `ER_BAD_DB_ERROR` / `ER_NO_SUCH_TABLE` | 資料庫或資料表不存在，檢查 `docker compose logs mysql` |
| `PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED` | 本機開發請在 `.env` 設定 `DB_ALLOW_PUBLIC_KEY_RETRIEVAL=true` |
| `port is already allocated` | 3306 被占用，改 `.env` 的 `DB_PORT`（例如 3307） |
| `EADDRINUSE` | 後端 port 被占用，改 `.env` 的 `PORT` |

## API

| 方法 | 路徑 | 驗證 | 說明 |
|---|---|---|---|
| GET | `/api/health` | 無 | 健康檢查 |
| POST | `/api/auth/login` | 無 | 登入，回傳 `authToken` 與使用者資訊 |
| POST | `/api/auth/getAccesstoken` | `Bearer <authToken>`（或 body 的 `authToken`） | 換發 `accessToken` |
| GET | `/api/users` | `Bearer <accessToken>` | 取得使用者列表 |
| POST | `/api/users` | `Bearer <accessToken>` | 新增使用者（需 `account`、`password`、`name`） |

### 錯誤碼

| errorCode | 意義 |
|---|---|
| 90000 | 帳號或密碼錯誤 |
| 90001 | authToken 無效、過期或未提供 |
| 90002 | accessToken 無效、過期或未提供 |
| 40000 | 欄位缺漏或格式錯誤 |
| 40900 | 帳號已存在 |
| 50000 | 伺服器內部錯誤 |

## 專案結構

```
server.js                 入口：載入設定、掛載路由、統一錯誤處理
sql/schema.sql            資料表定義
scripts/seed-admin.js     建立初始管理員
src/
  config/db.js            MySQL 連線池
  routes/                 URL 與 controller 的對應
  middlewares/            驗證 accessToken
  controllers/            處理請求與基本參數檢查
  services/               業務邏輯（登入、換發 token、使用者管理）
  repositories/           資料庫存取（唯一會寫 SQL 的地方）
```

## 已知限制

- `POST /api/users` 目前允許任何已登入者指定 `role: "admin"`，尚未做角色授權。
- 尚無自動化測試、登入 rate limit、token 撤銷機制。
- 資料表以 `schema.sql` 管理，尚未使用 migration 工具。
