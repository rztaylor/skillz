# <Project> commands. Run `make` to list them.
# Options: PORT=8080 changes the port `make run` uses.
#
# Template: delete every target this project has no use for.

PORT ?= 8080

.DEFAULT_GOAL := help
.PHONY: help setup run build watch test check lint fmt install package bump clean

help: ## List the commands
	@awk 'BEGIN {FS = ":.*## "} /^[a-zA-Z0-9_-]+:.*## / {printf "  make %-18s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

setup: node_modules ## Install the dependencies, if they changed

# Example for npm. Targets that need the dependencies depend on this file, not on `setup`.
node_modules: package-lock.json
	npm ci
	@touch node_modules

run: build ## Start the app on this computer
	@scripts/run.sh --port "$(PORT)"

build: node_modules ## Build the app
	@scripts/build.sh

watch: node_modules ## Rebuild on every change, until stopped
	@scripts/build.sh --watch

test: node_modules ## Run the tests
	@scripts/test.sh

check: lint test build ## Everything CI runs

lint: node_modules ## Check style and types
	@scripts/lint.sh

fmt: node_modules ## Rewrite the source in the project's format
	@scripts/fmt.sh

install: build ## Put the build where it is used
	@scripts/install.sh

package: build ## Build the files a release publishes
	@scripts/package.sh

bump: ## Set the version everywhere: make bump VERSION=1.2.3
	@[ -n "$(VERSION)" ] || { echo "Say which version: make bump VERSION=1.2.3" >&2; exit 2; }
	@scripts/bump.sh "$(VERSION)"

clean: ## Remove generated files
	rm -rf dist node_modules
