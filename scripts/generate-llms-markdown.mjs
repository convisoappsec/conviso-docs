import { cp, mkdir, readdir, rm } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const repositoryDirectory = join(scriptDirectory, '..');
const docsDirectory = join(repositoryDirectory, 'docs');
const outputDirectory = join(repositoryDirectory, 'static', 'llms', 'docs');

async function copyMarkdownFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });

  await Promise.all(entries.map(async entry => {
    const source = join(directory, entry.name);

    if (entry.isDirectory()) {
      await copyMarkdownFiles(source);
      return;
    }

    if (!entry.isFile() || !/\.mdx?$/i.test(entry.name)) return;

    const destination = join(outputDirectory, relative(docsDirectory, source));
    await mkdir(dirname(destination), { recursive: true });
    await cp(source, destination);
  }));
}

await rm(outputDirectory, { recursive: true, force: true });
await mkdir(outputDirectory, { recursive: true });
await copyMarkdownFiles(docsDirectory);
