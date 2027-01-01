import { basename } from 'node:path';
import sharp from 'sharp';
import { defineConfig, type Plugin } from 'vite';

/**
 * Ships the painted plates as WebP. The sources stay PNG and stay referenced by
 * name; only the build output is converted, keeping their EXIF provenance.
 */
function webpPlates(): Plugin {
  return {
    name: 'webp-plates',
    apply: 'build',
    enforce: 'post',
    async generateBundle(_, bundle) {
      const renames = new Map<string, string>();
      for (const [name, file] of Object.entries(bundle)) {
        if (file.type !== 'asset' || !name.endsWith('.png')) continue;
        const source = await sharp(file.source)
          .keepExif()
          .webp({ quality: 80, alphaQuality: 70, effort: 6, smartSubsample: true })
          .toBuffer();
        const fileName = name.replace(/\.png$/, '.webp');
        this.emitFile({ type: 'asset', fileName, source });
        delete bundle[name];
        renames.set(basename(name), basename(fileName));
      }
      for (const file of Object.values(bundle)) {
        if (file.type !== 'asset' || !file.fileName.endsWith('.html')) continue;
        let html = String(file.source);
        for (const [from, to] of renames) html = html.replaceAll(from, to);
        file.source = html;
      }
    },
  };
}

export default defineConfig({
  // Relative URLs so the build works from any GitHub Pages sub-path.
  base: './',
  plugins: [webpPlates()],
  server: { watch: { ignored: ['**/.impeccable/**', '**/test-results/**'] } },
});
