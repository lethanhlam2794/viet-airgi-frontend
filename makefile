SHELL := /bin/bash

APP_NAME := vietagri-frontend-nextjs

SERVER := gsw-staging
ARCHIVE_DIR := projects/archived

build:
	pnpm install
	pnpm build

zip: build
	echo "git: $$(git branch --show-current) - $$(git rev-parse HEAD)" | tee version.txt
	echo "build: $$(date)" | tee -a version.txt
	zip -r ${APP_NAME}.zip .next public scripts pnpm-workspace.yaml mockdata next.config.ts package.json pnpm-lock.yaml version.txt
	rm version.txt

publish: zip
	scp ${APP_NAME}.zip ${SERVER}:${ARCHIVE_DIR}
	rm ${APP_NAME}.zip
	ssh ${SERVER} 'sh projects/deploy22.sh ${APP_NAME}'

.PHONY: build zip publish
