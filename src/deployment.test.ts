import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import config from '../vite.config';

function readWorkflow(): string {
  return readFileSync(resolve(process.cwd(), '.github/workflows/pages.yml'), 'utf8');
}

function jobSection(workflow: string, job: 'build' | 'deploy'): string {
  const start = workflow.indexOf(`  ${job}:\n`);
  if (start < 0) return '';
  const end = job === 'build' ? workflow.indexOf('\n  deploy:\n', start) : -1;
  return workflow.slice(start, end < 0 ? undefined : end);
}

describe('deployment configuration', () => {
  it('uses relative production asset URLs', () => {
    expect(config.base).toBe('./');
  });
});

describe('GitHub Pages workflow', () => {
  it('runs only for main pushes and explicit operator dispatches', () => {
    const workflow = readWorkflow();

    expect(workflow).toContain('  push:\n    branches: [main]');
    expect(workflow).toContain('  workflow_dispatch:');
    expect(workflow.match(/branches:/g)).toHaveLength(1);
    expect(workflow).not.toContain('pull_request:');
  });

  it('verifies and packages the site with locked dependencies and current actions', () => {
    const build = jobSection(readWorkflow(), 'build');

    for (const expected of [
      'actions/checkout@v7',
      'actions/setup-node@v7',
      'node-version: 24',
      'npm ci',
      'npm run typecheck',
      'npm test -- --run',
      'npm run build',
      'actions/configure-pages@v5',
      'actions/upload-pages-artifact@v4',
      'path: dist/',
    ]) {
      expect(build).toContain(expected);
    }
  });

  it('deploys the verified artifact to the protected Pages environment', () => {
    const deploy = jobSection(readWorkflow(), 'deploy');

    expect(deploy).toContain('needs: build');
    expect(deploy).toContain("if: github.ref == 'refs/heads/main'");
    expect(deploy).toContain('name: github-pages');
    expect(deploy).toContain('url: ${{ steps.deployment.outputs.page_url }}');
    expect(deploy).toContain('actions/deploy-pages@v4');
  });

  it('limits build and deployment permissions', () => {
    const workflow = readWorkflow();
    const build = jobSection(workflow, 'build');
    const deploy = jobSection(workflow, 'deploy');

    expect(workflow).toContain('permissions:\n  contents: read');
    expect(build).not.toContain('pages: write');
    expect(build).not.toContain('id-token: write');
    expect(deploy).toContain('contents: read');
    expect(deploy).toContain('pages: write');
    expect(deploy).toContain('id-token: write');
  });

  it('cancels superseded deployments in the Pages concurrency group', () => {
    const workflow = readWorkflow();

    expect(workflow).toContain('concurrency:\n  group: github-pages\n  cancel-in-progress: true');
  });
});
