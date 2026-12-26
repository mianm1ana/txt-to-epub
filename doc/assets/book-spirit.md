# 纸间头像

蓝紫短发的猫耳少女，发夹是一本夹着红书签的书。矢量源文件为 `public/favicon.svg`。修改后在项目根目录用 librsvg 和 ImageMagick 重新导出：

```sh
for pair in 1024:doc/assets/book-spirit 128:public/book-spirit-mark 64:public/favicon-anime 180:public/apple-touch-icon; do
  rsvg-convert -w 2048 public/favicon.svg | magick - -resize "${pair%%:*}" -depth 8 "${pair#*:}.png"
done
```

四个尺寸依次用于高清头像、页头、浏览器标签页和触屏快捷方式。更新时同步调整 `index.html` 中的图标版本参数，避免浏览器沿用缓存。
