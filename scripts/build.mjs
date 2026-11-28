import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { Script } from 'node:vm';

const voices = {
    start: 'vpered-po-krisham',
    gate: 'vse-kluchi-sobrani',
    next: 'uroven-proiden',
    win: 'pobeda-mi-doma',
    retry: 'pobrobuem-eshe-raz',
    rescue: 'cherepashka-spasla-tebya',
    pet: 'teper-mi-vmeste',
    preview: 'miau-zvuk-vkluchon',
};

const html = await readFile('index.html', 'utf8');
const clipBlock = /(<script type="application\/json" id="voice-clips">)[^<]*(<\/script>)/;
if (!clipBlock.test(html)) throw new Error('Missing embedded voice library');
const clips = {};
for (const [id, name] of Object.entries(voices)) {
    const audio = await readFile(name + '.mp3');
    if (!audio.length) throw new Error('Empty recording: ' + name);
    clips[id] = audio.toString('base64');
}

const page = html.replace(clipBlock, (_, start, end) => start + JSON.stringify(clips) + end);
const scripts = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)];
if (!scripts.length) throw new Error('Missing game script');
for (const [, source] of scripts) new Script(source, { filename: 'index.html' });
await mkdir('dist', { recursive: true });
await writeFile('dist/index.html', page);
