.PHONY: html

html: source/index.html source/site.css source/site.js source/bonsai.js CNAME
	mkdir -p build/html
	rsync -a --delete source/ CNAME build/html/
