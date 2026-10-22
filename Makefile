HUGO_CMD ?= node scripts/hugo.mjs

.PHONY: build check server serve-prod

build: # 构建静态文件
	$(HUGO_CMD)
check: # 构建并将警告视为错误
	$(HUGO_CMD) --panicOnWarning
server: # 开发环境
	$(HUGO_CMD) server --bind 127.0.0.1 --port 13131 --baseURL http://localhost:13131/
serve-prod: # 发布环境
	$(HUGO_CMD) server --bind 127.0.0.1 --port 13131 --baseURL http://localhost:13131/ --disableFastRender -e production
