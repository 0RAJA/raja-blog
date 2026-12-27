HUGO_CMD ?= node scripts/hugo.mjs

.PHONY: build check server serve-prod

build: # 构建静态文件
	$(HUGO_CMD)
check: # 构建并检查发布目录中的资源和链接
	$(HUGO_CMD) --panicOnWarning
	node scripts/check-site.mjs
server: # 开发环境
	$(HUGO_CMD) server --bind 127.0.0.1 --port 13131 --baseURL http://localhost:13131/
serve-prod: # 发布环境
	$(HUGO_CMD) server --bind 127.0.0.1 --port 13131 --baseURL http://localhost:13131/ --disableFastRender -e production
