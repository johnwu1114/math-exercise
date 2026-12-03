#!/bin/bash

PAGES=(
    "/"
    "/schulte-table/"
    "/addition/"
    "/subtraction/"
    "/multiplication-9x9/"
    "/multiplication-19x19/"
    "/clock/"
)

CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

main() {
    # react-snap 自帶的 Chromium（2019 年 x86_64 版）在新版 macOS 起不來，有本機 Chrome 就改用它
    if [ -z "${PUPPETEER_EXECUTABLE_PATH:-}" ] && [ -x "${CHROME_PATH}" ]; then
        export PUPPETEER_EXECUTABLE_PATH="${CHROME_PATH}"
    fi

    # 預渲染失敗時不要覆蓋 docs，否則會部署沒有預渲染的版本
    npm run build || { echo "build 失敗，保留原本的 docs" >&2; exit 1; }

    # 先把舊 docs 移開，新產物搬成功才刪；搬失敗就放回去
    rm -rf docs.old
    if [ -d docs ]; then
        mv docs docs.old || { echo "無法移開舊的 docs" >&2; exit 1; }
    fi
    if ! mv build docs; then
        [ -d docs.old ] && mv docs.old docs
        echo "搬移 build 到 docs 失敗，已還原原本的 docs" >&2
        exit 1
    fi
    rm -rf docs.old

    exportSitemap
}

exportSitemap() {
    cat << EOF > docs/sitemap.xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:xhtml="http://www.w3.org/1999/xhtml">
EOF

    for page in "${PAGES[@]}"; do
        echo "  <url>" >> docs/sitemap.xml
        echo "    <loc>https://math-exercise.johnwu.cc/en${page}</loc>" >> docs/sitemap.xml
        echo "    <lastmod>$(date -u +'%Y-%m-%dT%H:%M:%SZ')</lastmod>" >> docs/sitemap.xml
        
        for langCode in $(ls src/locales/ | sed 's/\.[^.]*$//'); do
            echo "    <xhtml:link rel=\"alternate\" hreflang=\"${langCode}\" href=\"https://math-exercise.johnwu.cc/${langCode}${page}\" />" >> docs/sitemap.xml
        done

        echo "  </url>" >> docs/sitemap.xml
    done
    
  echo "</urlset>" >> docs/sitemap.xml
}

main "$@"