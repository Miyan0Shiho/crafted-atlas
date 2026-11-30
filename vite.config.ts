import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const project = path.dirname(fileURLToPath(import.meta.url));
const previewRoot = path.join(project, 'preview');
const vendor = path.join(previewRoot, 'library/vendor');
const catalog = JSON.parse(fs.readFileSync(path.join(previewRoot, 'library/manifest.json'), 'utf8'));
const groupsByName = new Map<string, any>(
  catalog.groups.flatMap((g: any) => [
    [g.lib + ':' + g.name, g],
    ...g.aliases.map((a: string) => [g.lib + ':' + a, g]),
  ]),
);
const extensions = ['', '.tsx', '.jsx', '.ts', '.js', '.css', '/index.tsx', '/index.jsx', '/index.ts', '/index.js'];
function find(base: string) {
  return extensions.map((ext) => base + ext).find((p) => fs.existsSync(p) && fs.statSync(p).isFile());
}

function registryResolver() {
  return {
    name: 'registry-imports',
    enforce: 'pre' as const,
    resolveId(this: any, source: string, importer?: string) {
      if (!importer) return null;
      if (source === '@/lib/utils') return path.join(previewRoot, 'library/shared/utils.ts');
      if (source === 'cobe' && importer.includes('/vendor/cult-ui/')) return this.resolve('cobe-modern', importer, { skipSelf: true });
      if (source === 'svg-dotted-map') return path.join(previewRoot, 'library/shared/dotted-map.ts');
      if (source === 'next/link') return path.join(previewRoot, 'library/shared/next-link.tsx');
      if (source.startsWith('next/')) return path.join(previewRoot, 'library/shared/next.tsx');
      if (source.startsWith('geist/font/')) return path.join(previewRoot, 'library/shared/font.ts');
      const lib = importer.split('/preview/library/vendor/')[1]?.split('/')[0];
      if (source.startsWith('@/') && lib) {
        const relative = source.slice(2);
        const direct = find(path.join(vendor, lib, relative));
        if (direct) return direct;
        if (lib === 'motif' && relative.startsWith('components/')) {
          const mapped = find(path.join(vendor, lib, relative.slice(11)));
          if (mapped) return mapped;
        }
        if (relative === 'components/fade-in') return path.join(previewRoot, 'library/shared/fade-in.tsx');
        if (relative.startsWith('components/ui/')) {
          const shared = find(path.join(previewRoot, 'library/shared/ui', relative.slice(14)));
          if (shared) return shared;
        }
        if (relative.startsWith('hooks/')) {
          const shared = find(path.join(previewRoot, 'library/shared', relative));
          if (shared) return shared;
        }
        const matched = groupsByName.get(lib + ':' + relative.split('/').at(-1));
        if (matched) {
          const entry = matched.variants.find((v: any) => v.name === matched.defaultVariant)?.entry;
          if (entry) return path.join(previewRoot, 'library', entry);
        }
      }
      return null;
    },
  };
}

export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/crafted-atlas/' : '/',
  plugins: [registryResolver(), react(), tailwindcss()],
  resolve: {
    alias: { '@site': path.join(project, 'src') },
    dedupe: ['react', 'react-dom', 'motion', 'three'],
  },
  server: {
    host: '127.0.0.1',
    port: 4179,
    strictPort: true,
    fs: { allow: [project] },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: path.join(project, 'index.html'),
        preview: path.join(project, 'preview.html'),
        craftPreview: path.join(project, 'craft-preview.html'),
      },
    },
    chunkSizeWarningLimit: 1600,
  },
  optimizeDeps: {
    include: ['react', 'react-dom/client', 'motion/react', 'lucide-react', 'clsx', 'tailwind-merge'],
    exclude: ['vgpu'],
  },
  define: { 'process.env': JSON.stringify({}) },
});
