// 用官方 EPUBCheck 校验样书。需要 Docker，首次运行会下载 EPUBCheck 和 Java 运行镜像。
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import JSZip from 'jszip';
import { PRESETS, getPreset } from '../src/presets/index.js';
import { createEpub } from '../src/utils/epub.js';

const VERSION = '5.4.0';
const SHA256 = '33350c61038e71dfb3d45a76aed04bf5481e6d5500cb780f6e98db8bbd15a28c';
const IMAGE = 'eclipse-temurin:21-jre-alpine';
const cache = fileURLToPath(new URL('../node_modules/.cache/epubcheck/', import.meta.url));
const home = path.join(cache, `epubcheck-${VERSION}`);

async function install() {
    // 完成标记最后写入，中断的解压不会被当成可用。
    const marker = path.join(home, '.complete');
    if (existsSync(marker)) return;
    console.log(`下载 EPUBCheck ${VERSION}`);
    const url = `https://github.com/w3c/epubcheck/releases/download/v${VERSION}/epubcheck-${VERSION}.zip`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`下载 EPUBCheck 失败：HTTP ${response.status}`);
    const data = Buffer.from(await response.arrayBuffer());
    if (createHash('sha256').update(data).digest('hex') !== SHA256) throw new Error('EPUBCheck 压缩包校验和不符');
    const zip = await JSZip.loadAsync(data);
    for (const entry of Object.values(zip.files)) {
        if (entry.dir) continue;
        const target = path.join(cache, entry.name);
        await mkdir(path.dirname(target), { recursive: true });
        await writeFile(target, await entry.async('nodebuffer'));
    }
    await writeFile(marker, '');
}

async function createSamples(directory) {
    const cover = { data: new Uint8Array(await readFile(new URL('../public/favicon-anime.png', import.meta.url))) };
    const samples = PRESETS.flatMap(({ id, sampleText }) => [null, cover].map(image => ({
        name: `${id}${image ? '-cover' : ''}`, presetId: id, text: sampleText, cover: image,
    })));
    const structures = {
        'chapters-only': '第一章 开始\n正文<&"\n第二章 继续\n正文',
        'intro-chapters': '简介内容\n第一章 开始\n正文',
        'volume-chapters': '第一卷 风起\n第一章 开始\n正文',
        'part-chapters': '第一部 山河\n第一章 开始\n正文',
        'no-heading': '没有标题的正文',
    };
    for (const [name, text] of Object.entries(structures)) samples.push({ name, text, cover: null });
    samples.push({ name: 'intro-only', sections: [{ type: 'intro', title: '简介', paragraphs: ['正文'] }], cover: null });
    for (const { name, text, sections, presetId, cover: image } of samples) {
        const { blob } = await createEpub({
            title: `样书 ${name}`, author: '纸间', presetId, cover: image,
            sections: sections ?? getPreset(presetId).parse(text),
        });
        await writeFile(path.join(directory, `${name}.epub`), Buffer.from(await blob.arrayBuffer()));
    }
    return samples.map(({ name }) => name);
}

if (spawnSync('docker', ['info'], { stdio: 'ignore' }).status !== 0) {
    console.error('未校验：需要可用的 Docker，请确认已安装且当前用户有权限访问。');
    process.exit(1);
}

await install();
const directory = await mkdtemp(path.join(tmpdir(), 'epubcheck-'));
try {
    const names = await createSamples(directory);
    // 逐本检查完再汇总，任一本有 Error 或 Warning 都算失败。
    const script = 'failed=0; for file in /books/*.epub; do echo "== ${file##*/}"; java -jar /epubcheck/epubcheck.jar --failonwarnings "$file" 2>&1 || failed=1; done; exit $failed';
    const { status } = spawnSync('docker', [
        'run', '--rm', '--network', 'none',
        '-v', `${directory}:/books:ro`, '-v', `${home}:/epubcheck:ro`,
        IMAGE, 'sh', '-c', script,
    ], { stdio: 'inherit' });
    if (status !== 0) {
        console.error('EPUBCheck 未通过');
        process.exitCode = 1;
    } else {
        console.log(`EPUBCheck 通过：${names.length} 本样书，零 Error、零 Warning`);
    }
} finally {
    await rm(directory, { recursive: true, force: true });
}
