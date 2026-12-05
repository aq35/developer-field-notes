TOOL_DIR := $(abspath $(dir $(lastword $(MAKEFILE_LIST))))
REPO_DIR := $(abspath $(TOOL_DIR)/../..)
BUILD_DIR ?= $(TOOL_DIR)/.preview
PORT ?= 4173
REVIEW_DIR := $(REPO_DIR)/tools/pr-review

.PHONY: build serve preview preview-files
build: $(TOOL_DIR)/node_modules/.package-lock.json
	cd "$(REPO_DIR)" && node tools/english/build.mjs "$(abspath $(BUILD_DIR))/english"

$(TOOL_DIR)/node_modules/.package-lock.json: $(TOOL_DIR)/package-lock.json
	npm ci --prefix "$(TOOL_DIR)"

preview-files: build
	install -m 0644 "$(REVIEW_DIR)/pr-review.html" "$(abspath $(BUILD_DIR))/index.html"
	install -m 0644 "$(REVIEW_DIR)/pr-review.js" "$(REVIEW_DIR)/pr-review-config.js" "$(abspath $(BUILD_DIR))/"
	@if [ -d "$(REVIEW_DIR)/checks" ]; then cp -R "$(REVIEW_DIR)/checks" "$(abspath $(BUILD_DIR))/"; fi

serve preview: preview-files
	@printf 'English preview: http://localhost:%s/english/\n' "$(PORT)"
	ruby -run -e httpd "$(abspath $(BUILD_DIR))" -b 127.0.0.1 -p "$(PORT)"
