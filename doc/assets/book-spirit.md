# 纸间头像

墨色短发的少女微微侧脸，捧着一本翻开的书，发间系一条梅红丝带。暖白底、低饱和，配色取自界面。源文件为 `book-spirit.png`（1254 × 1254，由 GPT-6.3 Astra 生成）。修改后在项目根目录用 ImageMagick 重新导出：

```sh
src=doc/assets/book-spirit.png
for pair in 128:public/book-spirit-mark 64:public/favicon-anime; do
  magick "$src" -resize 1024x1024 \
    \( -size 1024x1024 xc:black -fill white -draw 'roundrectangle 0,0 1023,1023 224,224' \) \
    -alpha off -compose CopyOpacity -composite -resize "${pair%%:*}" -strip -depth 8 "PNG32:${pair#*:}.png"
done
magick "$src" -resize 180 -strip -depth 8 PNG24:public/apple-touch-icon.png
```

三个尺寸依次用于页头、浏览器标签页和触屏快捷方式。前两个带圆角；触屏图标保持直角，由系统裁切。更新时同步调整 `index.html` 和 `src/App.jsx` 中的图标版本参数，避免浏览器沿用缓存。

## 生图提示词

```text
Square 1:1 app icon, Japanese anime illustration. Close-up head-and-shoulders portrait of a quiet, gentle literary girl, a spirit of paper and books. Soft ink-black bob haircut with warm charcoal tones, clean simple bangs, a calm faint smile, large softly lit anime eyes in muted plum-rose, both eyes open and looking slightly down toward the viewer. She holds a small open book with blank cream pages just below her chin, and one plum-rose ribbon bookmark (#c56473) is tied in her hair as the single strong accent. Simple warm off-white collar.
Style: refined modern anime key visual simplified for an icon, thin warm-charcoal line art of varying weight, flat cel shading with one soft shadow layer, delicate Japanese stationery and letterpress mood, restrained, airy, elegant.
Palette strictly limited: paper white #fefefb, warm cream #f0efeb, warm grey #d0cec6, ink #24231f, natural pale skin, plum rose #c56473. Low saturation everywhere except the ribbon.
Composition: centered, face large and filling most of the frame, strong readable dark-hair silhouette against a plain flat warm paper background (#f0efeb) that extends edge to edge, all important features inside the central 80 percent, clear shapes that remain recognizable at 32 pixels.
Avoid: blue or purple hair, cat ears, thick black sticker outlines, winking, open-mouth grin, neon, glossy gradients, 3D render, busy background, sparkles, petals, any text, letters, watermark, border, frame, rounded-corner mockup, drop shadow around the canvas.
Subtle three-quarter turn toward viewer’s right, gently side-swept bangs, broad plum-rose bow with two short tails on viewer’s left against the dark bob. Open book angled slightly across lower edge, hands out of frame.
```
