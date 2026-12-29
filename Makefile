.PHONY: dev build test lint typecheck format verify mobile-ios mobile-android

dev: ## Start workspace development servers
	pnpm dev

build: ## Build all workspace packages
	pnpm build

test: ## Run workspace tests
	pnpm test

lint: ## Lint workspace packages and the Tauri Rust shell
	pnpm lint
	cd packages/apps/mobile/tauri/src-tauri && cargo clippy --all-targets -- -D warnings

typecheck: ## Type-check workspace packages
	pnpm typecheck

format: ## Format workspace files and Rust sources
	pnpm format
	cd packages/apps/mobile/tauri/src-tauri && cargo fmt

mobile-ios: ## Build an unsigned local iOS archive
	pnpm --filter @open.calculator/mobile-tauri exec tauri ios build --ci --debug --no-sign --archive-only

mobile-android: ## Build a local debug Android APK (requires SDK/NDK)
	pnpm --filter @open.calculator/mobile-tauri exec tauri android build --ci --debug --apk --target aarch64

verify: ## Run the main local verification gate
	pnpm format:check
	pnpm lint
	pnpm typecheck
	pnpm test
	pnpm build
	cd packages/apps/mobile/tauri/src-tauri && cargo fmt --check && cargo clippy --all-targets -- -D warnings
