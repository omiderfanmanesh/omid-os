import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import portfolio from '../assets/data/portfolio.js';

test('portfolio reflects the December CV employment and course', () => {
    const brembo = portfolio.getExperienceById('brembo');
    assert.equal(brembo.current, false);
    assert.equal(brembo.end, '2026-11');
    assert.equal(brembo.type, 'contract');
    assert.match(brembo.company, /Apply S\.r\.l\./);
    assert.equal(portfolio.certifications[0].issuer, 'Coursera');
    assert.match(portfolio.certifications[0].name, /DP-203 Preparation/);
    const vhit = portfolio.getExperienceById('bosch');
    assert.match(vhit.responsibilities.join(' '), /OpenCV and binary masks/);
    assert.doesNotMatch(vhit.responsibilities.join(' '), /codebase that had none/);
    assert.match(portfolio.fileSystem['~'].children.experience.children['brembo.md'].content, /2026-07 — 2026-11/);
    assert.doesNotMatch(portfolio.knowledgeCorpus.find(c => c.id === 'exp-brembo').text, /Present/);
});

test('public metadata and CV link target the established domain', () => {
    const index = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
    assert.match(index, /rel="canonical" href="https:\/\/omiderfanmanesh\.ir\/?"/);
    assert.doesNotMatch(index, /omid-os\.dev/);
    for (const name of ['robots.txt', 'sitemap.xml']) {
        assert.doesNotMatch(fs.readFileSync(new URL('../' + name, import.meta.url), 'utf8'), /omid-os\.dev/);
    }
    const cv = fs.readFileSync(new URL('..' + portfolio.links.cv, import.meta.url));
    assert.equal(cv.subarray(0, 5).toString(), '%PDF-');
});

test('structured-data script remains allowed by the deployment CSP', async () => {
    const { createHash } = await import('node:crypto');
    const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
    const script = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1];
    const hash = createHash('sha256').update(script).digest('base64');
    for (const name of ['_headers', 'netlify.toml', 'server.mjs']) {
        assert.ok(fs.readFileSync(new URL('../' + name, import.meta.url), 'utf8').includes('sha256-' + hash), name);
    }
});
